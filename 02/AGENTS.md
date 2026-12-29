# AGENTS.md — 商城前端全局导航地图（Progressive Context Index）

> 本文件仅定义跨页面全局红线与子目录索引。执行单次页面需求时，请按 `agents/spec-index.json` 仅加载对应页面子目录的 `SPEC.md`。

## 全局前端红线
1. **跨页路由参数唯一标准**：列表页统一使用 `#/list?category=<key>`；详情页统一使用 `#/detail?productId=<id>`。
2. **金额表达唯一标准**：数据层一律使用整数分 `priceCents`，展示层一律通过 `formatPriceCents()` 输出 `¥XX.XX`。
3. **单一状态源**：购物车读写应通过共享 `cartStore` 完成，保持顶部导航栏角标同步，避免直接操作底层存储或污染只读商品列表。

## 页面与模块规范索引
- 跨页共享基础设施 -> [`src/shared/SPEC.md`](./src/shared/SPEC.md)
- 商城首页（Home） -> [`src/pages/home/SPEC.md`](./src/pages/home/SPEC.md)
- 商品列表页（Product List） -> [`src/pages/list/SPEC.md`](./src/pages/list/SPEC.md)
- 商品详情页（Product Detail） -> [`src/pages/detail/SPEC.md`](./src/pages/detail/SPEC.md)
