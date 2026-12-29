# 04：前端生成与判卷物理隔离 + 真实用户旅程留出集 + 持续反腐化工厂

> **为什么前端工程在 `03` 之后还需要 `04`？**
> 当团队把 `02`（按页面下沉的状态 Spec）和 `03`（仓库内前端静态扫描 + 链路单测）建好后，大规模用 AI 跑前端需求时会遇到最后两个深水区难题：
> 1. **面向可见单测过拟合（UI Overfitting / Reward Hacking）**：比如这次需求是「详情页支持多规格子 SKU 切换（标准版 / 旗舰版 / 胡桃木售罄限定版）」。AI 看到仓库公开冒烟测试只测了默认第一个规格和点击一次加购，于是偷懒一直读 `variants[0]` 的价格和库存，或者干脆顺手改掉测试文件里的断言让 CI 变绿！
> 2. **页面改了但文档没改（二次熵增）**：三个月后某位同学在首页新增了第 4 个分类入口「个护美妆（`beauty`）」，却忘了更新 `SPEC.md`，导致后续 AI 再读 `SPEC.md` 时又把第 4 个分类删掉了。

---

## 1. `04` 目录的双区物理隔离结构

1. **`agent_workspace/`（前端 Coding Agent 可读写工作区）**
   - [`pages/SPEC.md`](./agent_workspace/pages/SPEC.md)：带机器可对账锚点的三页面最新状态规范。
   - [`candidates/overfitted_mall_pr.js`](./agent_workspace/candidates/overfitted_mall_pr.js)：反面案例——公开冒烟测试 3/3 全绿，但切换子规格时价格不联动、切到售罄子规格仍能加购、连点加购超库存上限不拦截。
   - [`src/mall_production_app.js`](./agent_workspace/src/mall_production_app.js) & [`index.html`](./agent_workspace/index.html)：完整支持三页面流转 + 多规格切换 + 库存上限封顶的生产级前端实现（可直接浏览器打开交互）。

2. **`evaluator_vault/`（独立判卷保险箱 —— 对 Coding Agent 物理只读/不可见）**
   - **防篡改指纹锁 [`tamper_guard.mjs`](./evaluator_vault/tamper_guard.mjs)**：SHA-256 锁定受保护的数据契约与基准测试，AI 试图靠改测试过关时直接一票否决。
   - **隐藏真实用户旅程留出集 [`holdout_user_journeys.json`](./evaluator_vault/holdout_user_journeys.json)**：录制了 4 条 Coding Agent 看不见的深度购物旅程（切高配规格验 VIP 价、切售罄子规格验 `disabled`、仅剩 2 件库存连点 5 次加购验封顶、列表空搜索词兜底）。
   - **前端文档-UI 熵增巡检器 [`entropy_gc.mjs`](./evaluator_vault/entropy_gc.mjs)**：后台自动渲染首页与详情页 DOM，与 `SPEC.md` 声明的分类枚举和折扣率做双向对账，一旦出现“改了页面没改文档”立刻告警。

---

## 2. 运行体验命令
```bash
node 04/run_verification_factory.mjs
```
