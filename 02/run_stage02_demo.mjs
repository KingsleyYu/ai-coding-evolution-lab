#!/usr/bin/env node
/**
 * Stage 02 体验脚本（前端商城版）：
 * 1. 展示 01 -> 02 的显著提升：渐进式加载页面子目录 SPEC.md，节省 60%+ Token，且跨页路由断链和浮点尾差全部解决。
 * 2. 暴露 02 的新瓶颈：AI 自测 4/4 全绿，但列表 sort() 污染全局顺序、售罄按钮假禁用、加购后顶部购物车角标失步三大 Bug 逃逸！
 */

import { runStage01Diagnosis } from "../01/diagnose_stage01.mjs";
import { routeFrontendContext } from "./tools/context_router.mjs";
import { createMallAppStage02 } from "./src/mall_app.js";
import { runAiSelfTests } from "./tests/ai_self_test.mjs";

export function runStage02Demo() {
  const s1 = runStage01Diagnosis();
  const requirement = "需求 #010：在商品列表页支持价格升序与降序切换，保持默认推荐顺序可恢复";
  const routed = routeFrontendContext(requirement);
  const savedPct = (((s1.totalTokens - routed.tokens) / s1.totalTokens) * 100).toFixed(1);

  const aiTestResults = runAiSelfTests();

  // 模拟真实用户跨页操作踩中的 3 个逃逸 Bug
  const escapedBugs = [];
  const app = createMallAppStage02({ isVip: true });

  // 逃逸 Bug 1：先记录初始首页第一件主推商品（应为 p101），去列表页点一次价格升序后回首页，主推被篡改成了最便宜的 p102！
  const homeBefore = app.navigate("#/home").html;
  const firstFeaturedBefore = (homeBefore.match(/data-featured-id="([^"]+)"/) || [])[1];
  app.navigate("#/list?category=all&sort=price_asc");
  const homeAfter = app.navigate("#/home").html;
  const firstFeaturedAfter = (homeAfter.match(/data-featured-id="([^"]+)"/) || [])[1];
  if (firstFeaturedBefore !== firstFeaturedAfter) {
    escapedBugs.push(
      `[列表排序污染全局状态] 列表页直接调 list.sort() 原地篡改了共享源数组！用户在列表点完升序回到首页，「今日主推」首件商品从 ${firstFeaturedBefore} 被篡改成了 ${firstFeaturedAfter}！`
    );
  }

  // 逃逸 Bug 2：0 库存商品 p102 按钮只加了灰色 CSS class `btn-disabled`，漏加原生 `disabled`，点击照样入库！
  const detailSoldout = app.navigate("#/detail?productId=p102").html;
  const hasNativeDisabled = /id="btn-add-cart"[^>]*\bdisabled\b/.test(detailSoldout);
  const beforeLen = app.rawStorage.cartItems.length;
  app.clickAddToCart("p102");
  if (!hasNativeDisabled || app.rawStorage.cartItems.length > beforeLen) {
    escapedBugs.push(
      `[售罄按钮假禁用] 0 库存商品 p102 仅加了置灰样式 .btn-disabled 却漏写原生 disabled 属性，点击后依然成功写入了底层购物车！`
    );
  }

  // 逃逸 Bug 3：详情页加购正常商品 p101 后，因绕过 cartStore 直接写底层存储，顶部导航栏角标依然显示 购物车 (0)！
  app.clickAddToCart("p101");
  const navAfterAdd = app.navigate("#/detail?productId=p101");
  if (navAfterAdd.headerBadge === "购物车 (0)") {
    escapedBugs.push(
      `[跨组件状态失步] 详情页绕过共享 cartStore 直接写底层存储，加购后底层已有 ${app.rawStorage.cartItems.length} 件商品，但顶部导航栏角标仍卡在 "${navAfterAdd.headerBadge}"！`
    );
  }

  return {
    stage01Tokens: s1.totalTokens,
    stage02Tokens: routed.tokens,
    savedPct,
    loadedFiles: routed.loadedFiles,
    skippedFiles: routed.skippedFiles,
    aiTestsCount: aiTestResults.length,
    escapedBugs,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rep = runStage02Demo();
  console.log("=".repeat(78));
  console.log("【Stage 02 前端实验报告】渐进式上下文披露（AGENTS.md 路由 + 页面子目录 State Spec）");
  console.log("=".repeat(78));
  console.log("✅ [相比 Stage 01 的显著提升]");
  console.log(`   • 按需加载规范 : ${rep.loadedFiles.join(", ")}`);
  console.log(`   • 自动跳过规范 : ${rep.skippedFiles.join(", ")}`);
  console.log(
    `   • 上下文开销   : 从 Stage 01 的 ~${rep.stage01Tokens} Tokens 降至 ~${rep.stage02Tokens} Tokens（节省 ${rep.savedPct}%，随迭代次数恒定）`
  );
  console.log("   • 跨页契约统一 : 首页->列表页 ?category= 断链修复，详情页浮点尾差与秒杀误打折全部修复！\n");

  console.log("⚠️ [Stage 02 暴露的新瓶颈：前端文档干净 ≠ 生成的 UI 代码真正确]");
  console.log(`   • AI 自写单测表现 : ${rep.aiTestsCount}/${rep.aiTestsCount} 全部通过 (100% GREEN —— AI 自己给自己判卷)`);
  console.log(`   • 实际逃逸到页面上的交互故障 : 检出 ${rep.escapedBugs.length} 个典型前端隐患：`);
  rep.escapedBugs.forEach((b) => console.log(`     💥 ${b}`));
  console.log(
    "\n结论 -> 自然语言写一句“不要污染源数组、必须走 cartStore”，AI 写代码时很容易忘。\n        必须把前端规范升级为确定性的机器门禁（Harness Engineering）——进入 Stage 03！"
  );
  console.log("=".repeat(78));
}
