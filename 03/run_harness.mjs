#!/usr/bin/env node
/**
 * Stage 03 前端 Harness 运行器：
 * 依次执行 4 个前端确定性约束场景（冻结数据源契约 + 页面静态 Linter + 150 组三页面交互不变量 + 前端变异测试）
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { FROZEN_PRODUCTS } from "./src/shared/contracts.js";
import { lintFrontendPageFile } from "./harness/sensors/frontend_static_linter.mjs";
import { runUiFlowInvariants } from "./harness/sensors/ui_flow_invariants.mjs";
import { evaluateFrontendMutationScore } from "./harness/sensors/mutation_sensor.mjs";
import { createBadCandidateMallApp } from "./scenarios/candidate_bad_frontend_pr.js";
import { createVerifiedMallApp } from "./src/pages/mall_verified_app.js";
import { strongVerifiedFrontendSuite, weakAiFrontendSuite } from "./tests/test_suites.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function runStage03Harness() {
  // 场景 1：验证深度冻结商品目录物理封死原地 sort() 篡改
  let freezeBlockedSort = false;
  try {
    FROZEN_PRODUCTS.sort((a, b) => a.priceCents - b.priceCents);
  } catch (err) {
    if (err instanceof TypeError) freezeBlockedSort = true;
  }

  // 场景 2：静态 Linter 对「违规 AI 提交」vs「合规实现」的扫描结果
  const badLintErrors = lintFrontendPageFile(
    path.join(__dirname, "scenarios/candidate_bad_frontend_pr.js")
  );
  const goodLintErrors = lintFrontendPageFile(
    path.join(__dirname, "src/pages/mall_verified_app.js")
  );

  // 场景 3：150 组三页面随机交互序列不变量验证
  const badFlowFailures = runUiFlowInvariants(createBadCandidateMallApp, 150);
  const goodFlowFailures = runUiFlowInvariants(createVerifiedMallApp, 150);
  strongVerifiedFrontendSuite(createVerifiedMallApp);

  // 场景 4：变异测试评估（AI 弱单测 vs 黄金三页面验证集）
  const weakMutation = evaluateFrontendMutationScore(weakAiFrontendSuite);
  const strongMutation = evaluateFrontendMutationScore(strongVerifiedFrontendSuite);

  return {
    freezeBlockedSort,
    badLintErrors,
    goodLintErrors,
    badFlowFailures,
    goodFlowFailures,
    weakMutation,
    strongMutation,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rep = runStage03Harness();
  console.log("=".repeat(80));
  console.log("【Stage 03 前端实验报告】确定性约束体系（Frontend Harness: Guides + Sensors）");
  console.log("=".repeat(80));

  console.log("🛡️ [场景 1：前馈不可变契约与路由锁 (Frozen Catalog + Typed Routes)]");
  console.log(
    `   • 原地 PRODUCTS.sort() 状态污染拦截 : ${rep.freezeBlockedSort ? "✅ 运行时 TypeError 100% 物理封死" : "❌ 失败"}\n`
  );

  console.log("🔍 [场景 2 & 3：对「违规 AI 前端 PR」自动执行静态扫描 + 150 组三页面交互轰炸]");
  console.log(`   • 前端静态传感器毫秒级拦下 ${rep.badLintErrors.length} 处架构与精度违规：`);
  rep.badLintErrors.forEach((e) => console.log(`     🚫 ${e}`));
  console.log(`   • 三页面链路不变量引擎同步捕获崩溃/违规：`);
  rep.badFlowFailures.forEach((e) => console.log(`     🚫 ${e}`));

  console.log("\n🧬 [场景 4：前端变异测试传感器——识破「AI 写弱单测糊弄 CI」]");
  console.log(
    `   • AI 浅层组件单测 : 变异击杀率仅 ${rep.weakMutation.scorePct}% (${rep.weakMutation.killed.length}/${rep.weakMutation.total}) -> ❌ 拒绝准入！`
  );
  console.log(`     漏放的前端 Bug : ${rep.weakMutation.survived.join(", ")}`);
  console.log(
    `   • 黄金三页面验证集: 变异击杀率达 ${rep.strongMutation.scorePct}% (${rep.strongMutation.killed.length}/${rep.strongMutation.total}) -> ✅ 准入通过！\n`
  );

  console.log("✅ [合规三页面实现 `src/pages/mall_verified_app.js` 最终门禁结果]");
  console.log(
    `   • 静态违规: ${rep.goodLintErrors.length} | 150 组三页面交互不变量违规: ${rep.goodFlowFailures.length} | 变异击杀率: ${rep.strongMutation.scorePct}% -> 绿灯放行！`
  );
  console.log("=".repeat(80));
}
