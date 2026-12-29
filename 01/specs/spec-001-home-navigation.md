# Spec 001: 商城首页（Home）分类导航与主推入口

- **Status**: Approved
- **Page**: `Home`

## 1. Specify
首页包含主推 Banner、三大核心分类快捷卡片（`digital` 数码、`living` 家居、`apparel` 服饰）以及今日精选商品卡。
- **核心路由规范 [RULE-ROUTE-CAT-V1]**：点击首页分类卡片统一跳转至 `#/list?cat=<categoryKey>`；点击商品卡片统一跳转至 `#/detail?id=<productId>`。

## 2. Plan & Tasks
- [x] 实现 `renderHomePage()` 输出首页分类链接 `#/list?cat=...`
