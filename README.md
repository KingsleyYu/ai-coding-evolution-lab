# AI Coding 前端研发范式演进实验室 (`01` → `04`)
### 业务载体：极简生活美学商城（`首页 Home` → `商品列表页 Product List` → `商品详情页 Product Detail`）

本工程以一个轻量、真实的前端商城三页面流转为主线（**首页分类与秒杀入口 → 列表页分类筛选与价格排序 → 详情页多规格切换、会员折后价计算与加入购物车角标同步**），在 `01`、`02`、`03`、`04` 四个目录中完整呈现每一代 AI 研发范式**相比上一代变好了什么**，以及**在规模化后又暴露出什么新痛点**。

> 📚 **核心专题文档索引**：
> - 📄 [`SUMMARY.md`](./SUMMARY.md)：**AI 研发范式演进探索总结**（四阶段演进脉络、Spec 阶段痛点，以及「事前划红线 + 事后交三份验收证据」落地闭环）
> - 🏗️ [`ARCHITECTURE_AND_HEADLESS.md`](./ARCHITECTURE_AND_HEADLESS.md)：**PC + 移动端 Web 灵活高效架构与无头组件实践**（跨端分层、业界 4 种主流方案、为什么好架构是 AI 落地基石、Headless UI 双端代码示例）
> - 🚀 [`SUPERPOWERS_EVOLUTION.md`](./SUPERPOWERS_EVOLUTION.md)：**业界 Spec 范式演进实证**（拆解 `obra/superpowers` 从 v5 → v6 → v7 的降 Token、防假测试、动态分级与安全护栏升级）

---

## 四阶段前端演进全景

| 目录 | 研发范式阶段 | 相比上一阶段的巨大进步 | 暴露出的前端典型瓶颈（下一阶段要解的题） |
| :--- | :--- | :--- | :--- |
| [`01/`](./01/) | **扁平增量 Spec 驱动**<br>（`spec-001` ~ `spec-009` 全量灌入） | 告别 Vibe Coding 聊天记录丢需求，把三页面迭代按 `Specify → Plan → Tasks` 留档 | **历史 Delta 互相推翻**：首页跳列表传 `?cat=` 而列表读 `?category=`（跨页断链）；价格混用浮点元与整数分渲染出 `¥269.10000000000003`；单次需求 Token 持续膨胀 |
| [`02/`](./02/) | **渐进式披露 + 页面子目录状态 Spec**<br>（外层 `AGENTS.md` 路由 + 各页面 `SPEC.md`） | 顶层只放路由与共享红线，改列表页只加载 `shared` + `list` 的最新 State Spec；Token 省 ~63%，跨页参数零冲突 | **文档干净 ≠ 前端代码没坑**：AI 自写单测 4/4 全绿，却漏放了 `products.sort()` **原地篡改全局商品源数组**、售罄按钮**只加灰色 class 没加 `disabled` 真禁用**、绕过 Store 直写 `localStorage` 导致**顶部购物车角标不刷新** |
| [`03/`](./03/) | **前端确定性约束体系（Harness）**<br>（契约冻结 + 静态 Linter + 三页面链路不变量 + 变异测试） | `Object.freeze` 物理封死源数组篡改；静态扫描拦截页面直写 `localStorage`/`innerHTML`/浮点价格；150 组三页面交互不变量 + 变异测试揪出 AI 凑数假单测 | **同仓自博弈与长期二次脱节**：AI 看到公开单测只测默认规格后写出“只兼容首个默认 SKU”的过拟合代码，或半年后新增分类却忘了同步更新 `SPEC.md` |
| [`04/`](./04/) | **生成与验收物理隔离的验证工厂**<br>（防篡改指纹 + 隐藏真实用户旅程留出集 + 文档/UI 熵增 GC） | 工作区与判卷保险箱隔离：拦截偷改单测；用隐藏的真实深度购物旅程（切售罄子规格、连点加购超库存上限）击穿硬编码过拟合；后台 GC 自动巡检页面代码与 `SPEC.md` 漂移 | 工程师从逐行盯 DOM/CSS/JS 的 `In-the-loop`，升级为设计前端契约与验收防线的 `On-the-loop` |

---

## 快速运行与本地浏览器预览

无需安装任何 `npm` 依赖包（原生 ES Module，Node.js 18+ 直接运行）：

```bash
# 1. 一键运行 01 -> 04 四阶段横向实测对比报告
npm run compare
# 或直接执行：
node run_comparison.mjs

# 2. 单独运行任意阶段的诊断 / 验证门禁实验
node 01/diagnose_stage01.mjs
node 02/run_stage02_demo.mjs
node 03/run_harness.mjs
node 04/run_verification_factory.mjs

# 3. 在浏览器中直接打开商城三页面交互体验（以 01 故障版 vs 03 纯净版为例）
npx serve .
# 浏览器访问 http://localhost:3000/01/ 与 http://localhost:3000/03/ 即可直观体验页面差异
```
