#!/usr/bin/env node
/**
 * Stage 01 诊断实验脚本（三页面商城前端版）：
 * 模拟当第 10 个需求（Spec 010：详情页新增多规格 SKU 切换）到来时，
 * 把 specs/ 下 spec-001 ~ spec-009 全量扔给 AI 引发的三大前端工程事故：
 * 1. 上下文 Token 线性堆积
 * 2. Approved 状态下的前端规范互相推翻（路由参数、金额精度、秒杀/库存规则）
 * 3. 三页面真实跳转链路（首页 -> 列表页 -> 详情页）出现断链、价格浮点尾差与 0 库存加购漏洞
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createMallAppStage01 } from "./src/mall_app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SPECS_DIR = path.join(__dirname, "specs");

const CONFLICT_RULES = [
  {
    title: "首页→列表页跨页路由参数冲突",
    tagA: "RULE-ROUTE-CAT-V1",
    tagB: "RULE-ROUTE-CATEGORY-V2",
    reason:
      "Spec 001 规定首页分类跳转 `#/list?cat=digital`，Spec 006 将列表页接收参数改为 `?category=digital` 却未清理 Spec 001，Spec 009 又照抄旧文档写回了 `?cat=`。",
  },
  {
    title: "前端价格渲染精度规范冲突（浮点元 vs 整数分）",
    tagA: "RULE-PRICE-FLOAT-YUAN",
    tagB: "RULE-PRICE-CENTS-INT",
    reason:
      "Spec 002 要求浮点元直接拼接，Spec 007 强制全站改用整数分 priceCents 防尾差，Spec 009 又把 `(priceCents / 100) * 0.9` 浮点乘法带回了详情页。",
  },
  {
    title: "秒杀 VIP 互斥与零库存加购规则冲突",
    tagA: "RULE-SOLDOUT-ALLOW-PREORDER",
    tagB: "RULE-SOLDOUT-HARD-DISABLE",
    reason:
      "Spec 004/005 允许全品类打 VIP 9 折且 0 库存可预订加购；Spec 008 要求秒杀禁折且 0 库存必须 disabled 严禁加购——两套相反文档同时处于 Approved 状态！",
  },
];

export function estimateTokens(text) {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonCjk = text
    .replace(/[\u4e00-\u9fff]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.round(cjk * 0.7 + nonCjk * 1.3);
}

export function runStage01Diagnosis() {
  const files = fs
    .readdirSync(SPECS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const tagMap = new Map();
  const chunks = [];

  for (const file of files) {
    const content = fs.readFileSync(path.join(SPECS_DIR, file), "utf8");
    chunks.push(`--- ${file} ---\n${content}`);
    for (const match of content.matchAll(/\[(RULE-[A-Z0-9-]+)\]/g)) {
      const tag = match[1];
      if (!tagMap.has(tag)) tagMap.set(tag, []);
      tagMap.get(tag).push(file);
    }
  }

  const totalTokens = estimateTokens(chunks.join("\n\n"));

  const conflicts = CONFLICT_RULES.filter(
    (c) => tagMap.has(c.tagA) && tagMap.has(c.tagB)
  ).map((c) => ({
    ...c,
    pair: `${tagMap.get(c.tagA)[0]} vs ${tagMap.get(c.tagB)[0]}`,
  }));

  // 真实模拟用户在三页面间的点击流转：首页 -> 列表页 -> 详情页
  const app = createMallAppStage01({ isVip: true });
  const uiBugs = [];

  // 1. 首页点击「极简数码」分类跳往列表页
  const homeHtml = app.navigate("#/home").html;
  const digitalHrefMatch = homeHtml.match(/id="home-cat-digital"\s+href="([^"]+)"/);
  const targetHash = digitalHrefMatch ? digitalHrefMatch[1] : "#/list?cat=digital";
  const listView = app.navigate(targetHash);
  // 极简数码只有 2 件商品（p101, p104），但由于 ?cat vs ?category 断链，列表页渲染出了全部 4 件！
  const renderedCardsCount = (listView.html.match(/data-product-id="/g) || []).length;
  if (renderedCardsCount !== 2) {
    uiBugs.push(
      `[首页→列表页路由断链] 用户在首页点击「极简数码」(${targetHash})，期望列表页筛选出 2 件数码商品，实际列表页只认 ?category= 渲染了全部 ${renderedCardsCount} 件！`
    );
  }

  // 2. 进入 p101 音箱详情页检查价格渲染精度（29900 分 VIP 9 折应为 ¥269.10）
  const detailP101 = app.navigate("#/detail?productId=p101").html;
  const priceMatch = detailP101.match(/id="detail-price">([^<]+)</);
  const renderedPrice = priceMatch ? priceMatch[1] : "";
  if (renderedPrice !== "¥269.10") {
    uiBugs.push(
      `[详情页价格浮点尾差曝光] 商品 p101 期望渲染 VIP 价 ¥269.10，实际页面直接渲染出 "${renderedPrice}"！`
    );
  }

  // 3. 进入 p102（已售罄 stock=0 的限时秒杀台灯）检查秒杀禁折与 0 库存禁用加购
  const detailP102 = app.navigate("#/detail?productId=p102").html;
  const hasDisabledAttr = /id="btn-add-cart"[^>]*\bdisabled\b/.test(detailP102);
  app.addToCart("p102");
  if (!hasDisabledAttr || app.state.cartCount > 0) {
    uiBugs.push(
      `[详情页售罄与秒杀失控] 0 库存秒杀商品 p102 加购按钮未设 disabled，点击后购物车角标竟变成了 ${app.state.cartCount}（且秒杀价被误打 9 折）！`
    );
  }

  return {
    specCount: files.length,
    totalTokens,
    conflicts,
    uiBugs,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rep = runStage01Diagnosis();
  console.log("=".repeat(78));
  console.log("【Stage 01 前端诊断报告】扁平 Spec 堆积模式（spec-001 ~ spec-009 全量注入）");
  console.log("=".repeat(78));
  console.log(
    `1. 上下文 Token 堆积 : 单次前端小需求需前置吞入 ${rep.specCount} 份历史文档（~${rep.totalTokens} Tokens，70% 为过时页面废案）\n`
  );
  console.log(`2. 文档规范互相打架  : 检出 ${rep.conflicts.length} 组同为 Approved 的规范冲突：`);
  rep.conflicts.forEach((c, i) => {
    console.log(`   ❌ 冲突 ${i + 1} [${c.title}] (${c.pair})`);
    console.log(`      原因: ${c.reason}`);
  });
  console.log(`\n3. 三页面真实交互故障 : 检出 ${rep.uiBugs.length} 个用户肉眼可见的前端线上 Bug：`);
  rep.uiBugs.forEach((b) => console.log(`   💥 ${b}`));
  console.log(
    "\n结论 -> 扁平追加 Spec 文档在跨页面前端工程中会导致路由参数、状态字段、UI 规则前后打架。\n        新同学接手完全不敢改代码，必须演进到 Stage 02！"
  );
  console.log("=".repeat(78));
}
