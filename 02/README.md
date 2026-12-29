# 02：渐进式上下文披露 + 页面子目录状态 Spec 下沉（前端商城版）

## 1. 目录结构是怎么优化的？
不再像 `01` 那样把所有需求按 `spec-001` ~ `spec-009` 堆在一个文件夹里全量喂给 AI，而是按前端页面边界做了分层下沉：

- **外层极简导航**：[`AGENTS.md`](./AGENTS.md) + [`agents/spec-index.json`](./agents/spec-index.json) —— 只记录跨页红线与子目录路由表。
- **按页面/共享层下沉的「当前状态（State）Spec」**：
  - [`src/shared/SPEC.md`](./src/shared/SPEC.md)：全局路由参数契约、整数分格式化函数、购物车状态中心规范。
  - [`src/pages/home/SPEC.md`](./src/pages/home/SPEC.md)：首页最新交互状态。
  - [`src/pages/list/SPEC.md`](./src/pages/list/SPEC.md)：商品列表页最新筛选与排序状态。
  - [`src/pages/detail/SPEC.md`](./src/pages/detail/SPEC.md)：商品详情页最新规格、秒杀互斥与加购状态。
- **历史归档隔离**：[`adr/ADR-001-frontend-history.md`](./adr/ADR-001-frontend-history.md) 记录当初为什么从 `?cat=` 改成 `?category=`，默认绝不塞进日常 AI Coding 上下文。

## 2. 相比 `01` 变好了什么？（显著提升）
1. **单次需求 Token 消耗锐减 ~60%+ 且恒定**：比如开发「列表页价格排序」时，[`tools/context_router.mjs`](./tools/context_router.mjs) 只加载 `AGENTS.md` + `shared/SPEC.md` + `list/SPEC.md`，自动跳过首页、详情页和历史 ADR。
2. **跨页路由断链与浮点尾差彻底消除**：子目录只保留归并后的唯一最新规则，`01` 里首页跳列表页参数不一致、详情页 `¥269.10000000000003` 的问题全部解决。

## 3. 这一阶段依然遗留的前端痛点（为什么还要往 `03` 走？）
**解决了「把前端需求干净地描述给 AI」，不等于「AI 写出的前端代码真的安全可靠」：**
- AI 读了干净的 `SPEC.md` 写出 [`src/mall_app.js`](./src/mall_app.js)，并顺手写了 4 个单元测试 [`tests/ai_self_test.mjs`](./tests/ai_self_test.mjs)，**跑测试 4/4 全部绿灯通过**！
- 但实际上有 **3 个非常典型的前端隐蔽 Bug 逃逸到了页面上**：
  1. **列表排序原地污染全局数据源**：AI 在列表页直接写了 `PRODUCTS.sort(...)` 原地修改引用数组——用户在列表页点了一次“价格升序”后，再切回“默认推荐”或回到“首页今日主推”，全站商品顺序都被永久改乱了！
  2. **售罄按钮“假禁用”**：AI 给 0 库存商品按钮加了置灰样式 `class="btn-disabled"`，却漏加原生 `disabled` 属性与点击守卫，用户点灰色按钮照样能加购！
  3. **跨层绕过 Store 导致顶部角标不刷新**：详情页加购时 AI 直接写了底层存储缓存，没走统一 `cartStore`，导致详情页提示加购成功，顶部导航栏的 `购物车 (0)` 角标却纹丝不动！

## 4. 运行体验脚本
```bash
node 02/run_stage02_demo.mjs
```
