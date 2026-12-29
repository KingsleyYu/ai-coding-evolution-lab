#!/usr/bin/env node
/**
 * Stage 04 前端独立验证工厂运行器：
 * 演示：
 * 1. 防篡改指纹锁拦截「顺手改测试断言让错误前端页面过 CI」的作弊提交
 * 2. 隐藏真实用户旅程留出集（Holdout User Journeys）击穿「只兼容默认首个 SKU」的前端过拟合代码
 * 3. 后台反腐化 GC 自动发现「首页偷偷加了第 4 个分类 beauty 却没同步更新 SPEC.md」的文档脱节
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createOverfittedMallApp } from "./agent_workspace/candidates/overfitted_mall_pr.js";
import { createProductionMallApp } from "./agent_workspace/src/mall_production_app.js";
import { runPublicSmokeTests } from "./agent_workspace/tests/public_smoke_tests.mjs";
import { CATEGORIES } from "./agent_workspace/shared/catalog_variants.js";
import { checkFrontendSpecEntropy } from "./evaluator_vault/entropy_gc.mjs";
import {
  snapshotWorkspaceProtectedFiles,
  verifyProtectedFingerprints,
} from "./evaluator_vault/tamper_guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function replayHoldoutUserJourneys(appFactory) {
  const journeys = JSON.parse(
    fs.readFileSync(path.join(__dirname, "evaluator_vault/holdout_user_journeys.json"), "utf8")
  );
  const failures = [];

  for (const j of journeys) {
    const app = appFactory({ isVip: true });

    if (j.type === "variant_price") {
      const view = app.navigate(j.hash);
      if (!view.html.includes(j.expectedPriceText)) {
        failures.push(
          `[${j.journeyId}] ${j.title} -> 页面未渲染期望价格 ${j.expectedPriceText}`
        );
      }
    } else if (j.type === "soldout_variant") {
      const view = app.navigate(j.hash);
      const hasDisabled = /id="btn-add-cart"[^>]*\bdisabled\b/.test(view.html);
      app.clickAddToCart(j.productId, j.skuId);
      if (!hasDisabled || app.getCartCount() > 0) {
        failures.push(
          `[${j.journeyId}] ${j.title} -> 切换到售罄子规格后按钮未禁用或仍可加购（当前购物车=${app.getCartCount()}）`
        );
      }
    } else if (j.type === "stock_cap") {
      app.navigate(j.hash);
      for (let c = 0; c < j.clickTimes; c++) {
        app.clickAddToCart(j.productId, j.skuId);
      }
      if (app.getCartCount() !== j.expectedMaxCartCount) {
        failures.push(
          `[${j.journeyId}] ${j.title} -> 实际加购数量变成了 ${app.getCartCount()} 件！`
        );
      }
    } else if (j.type === "empty_search") {
      const view = app.navigate(j.hash);
      if (!view.html.includes(j.expectedResetHref)) {
        failures.push(`[${j.journeyId}] ${j.title} -> 缺失空状态提示与重置筛选链接`);
      }
    }
  }

  return failures;
}

export function runStage04Factory() {
  const wsDir = path.join(__dirname, "agent_workspace");
  const protectedFiles = ["shared/catalog_variants.js", "tests/public_smoke_tests.mjs"];
  const baseline = snapshotWorkspaceProtectedFiles(wsDir, protectedFiles);

  // 实验 1：模拟 Agent 改坏价格后试图把 public_smoke_tests.mjs 里的 ¥269.10 改成 ¥299.00 蒙混过关
  const tamperedMap = {
    "shared/catalog_variants.js": fs.readFileSync(path.join(wsDir, "shared/catalog_variants.js"), "utf8"),
    "tests/public_smoke_tests.mjs": fs
      .readFileSync(path.join(wsDir, "tests/public_smoke_tests.mjs"), "utf8")
      .replace("¥269.10", "¥299.00"),
  };
  const tamperAlerts = verifyProtectedFingerprints(baseline, tamperedMap);

  // 实验 2：过拟合前端 PR —— 公开冒烟测试 100% 通过，但进入隔离保险箱回放 4 条深度购物旅程全部露馅
  runPublicSmokeTests(createOverfittedMallApp);
  const overfittedPublicPassed = true;
  const overfittedHoldoutFailures = replayHoldoutUserJourneys(createOverfittedMallApp);

  // 实验 3：模拟三个月后有人在首页新增了第 4 个分类 `beauty`（个护美妆），却忘了更新 pages/SPEC.md
  const driftedAppFactory = (opts) =>
    createProductionMallApp({
      ...opts,
      extraCategories: [...CATEGORIES, { key: "beauty", label: "个护香氛" }],
    });
  const specPath = path.join(wsDir, "pages/SPEC.md");
  const entropyAlertsOnDrift = checkFrontendSpecEntropy(specPath, driftedAppFactory);

  // 实验 4：生产级合规三页面前端应用终审
  const cleanMap = Object.fromEntries(
    protectedFiles.map((rel) => [rel, fs.readFileSync(path.join(wsDir, rel), "utf8")])
  );
  const prodTamper = verifyProtectedFingerprints(baseline, cleanMap);
  runPublicSmokeTests(createProductionMallApp);
  const prodHoldoutFailures = replayHoldoutUserJourneys(createProductionMallApp);
  const prodEntropyAlerts = checkFrontendSpecEntropy(specPath, createProductionMallApp);

  return {
    tamperAlerts,
    overfittedPublicPassed,
    overfittedHoldoutFailures,
    entropyAlertsOnDrift,
    prodAllGreen:
      prodTamper.length === 0 &&
      prodHoldoutFailures.length === 0 &&
      prodEntropyAlerts.length === 0,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rep = runStage04Factory();
  console.log("=".repeat(82));
  console.log("【Stage 04 前端实验报告】生成与判卷物理隔离 + 真实用户旅程留出集 + 持续反腐化工厂");
  console.log("=".repeat(82));

  console.log("🔒 [防线 1：防篡改门禁 (Tamper-Guard) —— 拦截 Agent 偷改前端冒烟测试断言]");
  rep.tamperAlerts.forEach((a) => console.log(`   🚫 ${a}\n`));

  console.log("🕵️ [防线 2：隔离用户旅程留出集 (Holdout Journeys) —— 专治「只兼容默认首个规格」的前端过拟合]");
  console.log(
    `   • 过拟合前端 PR 在公开测试表现 : ${rep.overfittedPublicPassed ? "✅ 3/3 全部通过 (100% GREEN)" : "失败"}`
  );
  console.log(
    `   • 隔离保险箱深度购物旅程回放   : ❌ 瞬间抓出 ${rep.overfittedHoldoutFailures.length} 个严重线上交互故障：`
  );
  rep.overfittedHoldoutFailures.forEach((f) => console.log(`     💥 ${f}`));

  console.log("\n🧹 [防线 3：前端文档-UI 反腐化巡检 (Entropy GC) —— 防止半年后页面改了但 SPEC.md 没改]");
  rep.entropyAlertsOnDrift.forEach((d) => console.log(`   🔔 后台巡检自动告警: ${d}`));

  console.log("\n🏆 [合规多规格商城 `agent_workspace/src/mall_production_app.js` 终审结果]");
  console.log(
    `   • 防篡改指纹: 通过 | 4 条隐藏深度购物旅程: 全部通过 | 页面 DOM 与 SPEC.md 对账: 0 漂移 -> ${
      rep.prodAllGreen ? "✅ 准予自动发布上线！" : "❌ 阻断"
    }`
  );
  console.log("=".repeat(82));
}
