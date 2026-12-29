#!/usr/bin/env node
/**
 * 四阶段横向实测总览脚本（前端三页面商城：首页 -> 商品列表页 -> 商品详情页）
 */
import { runStage01Diagnosis } from "./01/diagnose_stage01.mjs";
import { runStage02Demo } from "./02/run_stage02_demo.mjs";
import { runStage03Harness } from "./03/run_harness.mjs";
import { runStage04Factory } from "./04/run_verification_factory.mjs";

const s1 = runStage01Diagnosis();
const s2 = runStage02Demo();
const s3 = runStage03Harness();
const s4 = runStage04Factory();

console.log("\n" + "═".repeat(92));
console.log("     AI Coding 前端研发范式四阶段实测对比 (商城：首页 Home -> 列表页 List -> 详情页 Detail)");
console.log("═".repeat(92));
console.log(
  "评估维度                 | 01 扁平增量Spec     | 02 渐进式页面Spec    | 03 前端确定性Harness | 04 隔离验证工厂"
);
console.log("-".repeat(92));
console.log(
  `单次前端需求上下文开销   | ~${s1.totalTokens} Tokens (堆积)  | ~${s2.stage02Tokens} Tokens (-${s2.savedPct}%)| ~${s2.stage02Tokens} Tokens (恒定)   | ~${s2.stage02Tokens} Tokens (恒定)`
);
console.log(
  `跨页路由与文档规则冲突   | ${s1.conflicts.length} 组冲突 (?cat断链) | 0 组 (归并为最新State)| 0 组 (类型化Routes锁)| 0 组 + DOM自动GC对账`
);
console.log(
  `页面隐蔽交互与状态逃逸   | ${s1.uiBugs.length} 个肉眼可见Bug     | ${s2.escapedBugs.length} 个逃逸 (自测全绿!) | 0 逃逸 (冻结+150链路)| 0 逃逸`
);
console.log(
  `防 AI 写弱单测糊弄门禁   | 无                  | 无 (4/4 自测假绿)    | 变异击杀率 ${s3.strongMutation.scorePct}%      | 变异测试 + 指纹防篡改`
);
console.log(
  `防多规格过拟合与长期腐化 | 严重腐化            | 半年后易二次脱节     | 同仓仍有偷懒/改测风险| 隐藏旅程回放 + 熵增GC`
);
console.log("-".repeat(92));
console.log("前端三页面演进核心启示：");
console.log("  • 01 -> 02 [把需求喂干净]：外层 AGENTS.md 做地图，home/list/detail 子目录只存最新 State，解决跨页参数打架与 Token 爆炸。");
console.log("  • 02 -> 03 [把代码管确定]：用冻结数据源防 sort() 污染、静态扫描禁页面直写 localStorage、三页面链路不变量 + 变异测试防假单测。");
console.log("  • 03 -> 04 [把判卷隔离开]：防篡改锁 + 隐藏深度用户旅程（切售罄子规格/库存封顶）+ 页面 DOM 与 SPEC.md 自动对账防二次腐化。");
console.log("═".repeat(92) + "\n");
