# Spec 002: 商品列表页（Product List）展示与浮点元价格规范

- **Status**: Approved
- **Page**: `Product List`

## 1. Specify
商品列表页支持按分类筛选与价格排序，渲染商品名称、分类标签与价格。
- **核心价格规范 [RULE-PRICE-FLOAT-YUAN]**：前端商品对象统一采用 `price: number`（浮点元，如 `299.9` 元），页面直接通过 `` `¥${product.price}` `` 拼接渲染。

## 2. Plan & Tasks
- [x] 实现 `renderListPage()` 商品网格渲染
