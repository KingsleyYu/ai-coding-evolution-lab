# 03：前端确定性约束与验证体系（Frontend Harness Engineering）

## 1. 这一阶段要解决的核心问题
在 `02` 解决了「如何把跨页面前端需求干净、省 Token 地喂给 AI」之后，`03` 通过 **4 个具体的前端工程场景示例**，展示如何把软性的文档要求变成**高确定性的机器护栏（前馈引导 Guides + 反馈传感器 Sensors）**，让 AI 一旦写出 `02` 那种隐蔽 UI Bug 就立刻被机器打回自修。

---

## 2. 四个前端确定性约束场景示例

### 场景示例 1：前馈路由与不可变数据源契约（[`src/shared/contracts.js`](./src/shared/contracts.js)）
- **深度冻结商品目录（`deepFreeze(CATALOG)`）**：如果 AI 在列表页再写出 `products.sort(...)` 原地修改源数组，JavaScript 运行时直接抛出 `TypeError` 崩溃报错，从根源强制 AI 写成 `[...products].sort(...)` 纯函数派生！
- **类型化路由构造函数（`Routes.toList` / `Routes.toDetail`）**：封死手拼 `#/list?cat=` 字符串的可能，跨页跳转参数 100% 对齐。

### 场景示例 2：前端架构分层、XSS 与金额精度静态传感器（[`harness/sensors/frontend_static_linter.mjs`](./harness/sensors/frontend_static_linter.mjs)）
直接扫描 `src/pages/**` 页面代码，毫秒级阻断四类前端高频违规：
1. **禁止页面组件直触底层存储**：检测到 `localStorage` / `sessionStorage` / `rawStorage` 直接报错，强制走共享 `cartStore`（根治顶部导航栏购物车角标不刷新）。
2. **禁止裸浮点价格计算**：页面层出现 `/ 100`、`.toFixed(2)` 或 `* 0.9` 直接报错，强制调用经过验证的 `formatPriceCents()` / `calcDisplayPriceCents()`。
3. **禁止不安全 HTML 拼接**：动态文本未调用 `escapeHtml()` 直接拼入模板时报警拦截（防搜索词/商品标题 XSS 注入）。
4. **禁止硬编码旧路由参数**：检测 `?cat=` 或 `?id=` 残留。

### 场景示例 3：三页面链路状态与无障碍（A11y）不变量引擎（[`harness/sensors/ui_flow_invariants.mjs`](./harness/sensors/ui_flow_invariants.mjs)）
随机生成 **150 组跨页面用户操作序列**（首页点不同分类 → 列表切各种排序/搜索词再切回默认 → 进不同库存/秒杀商品详情页 → 连续点击加购），自动断言 5 条前端铁律：
1. **源数据零污染不变量**：无论在列表页怎么切换升序/降序/筛选，回到首页或切回默认排序时，商品顺序与初始快照 100% 一致。
2. **售罄真禁用不变量（A11y + 逻辑双保险）**：所有 `stock === 0` 商品详情页按钮必须包含原生 `disabled` 与 `aria-disabled="true"` 属性，且调用加购动作后 `cartCount` 绝不增加。
3. **顶栏状态实时同步不变量**：每次合法加购后，顶部导航栏 `#header-cart-badge` 的数字与 `cartStore.getCount()` 严格相等。
4. **渲染无坏值不变量**：任何页面 HTML 中绝不出现 `NaN`、`undefined`、`null` 或未转义的 `<script>`。

### 场景示例 4：前端变异测试传感器——专治「AI 写弱单测糊弄门禁」（[`harness/sensors/mutation_sensor.mjs`](./harness/sensors/mutation_sensor.mjs)）
自动往前端逻辑里注入 4 个高频细微 Bug（① 删掉按钮原生 `disabled` 只留置灰 class；② 秒杀商品误开 VIP 9 折；③ 列表排序漏复制数组；④ 加购未同步顶栏角标）：
- AI 随手写的浅层组件测试击杀率仅 **25%（被门禁拒绝）**；
- Harness 三页面黄金验证集击杀率达 **100%（准入放行）**。

---

## 3. 运行体验与浏览器预览
```bash
node 03/run_harness.mjs
```
（浏览器打开 `03/index.html` 可体验修复全部漏洞、支持分类筛选 + 价格排序 + 规格选择 + 顶栏购物车角标实时同步的完整三页面商城。）
