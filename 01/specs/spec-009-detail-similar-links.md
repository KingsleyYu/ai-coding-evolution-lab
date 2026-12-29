# Spec 009: 详情页底部「同分类推荐」跳转（新同学让 AI 读取全量 Spec 生成）

- **Status**: Approved
- **Page**: `Product Detail`

## 1. Specify
在商品详情页底部增加「查看更多同分类商品」入口与折后价提示。
- 新同学用 AI 生成本 Spec 时，AI 从 `Spec 001` 与 `Spec 002` 中提取了旧规则：
  - 跳转链接写成了 `#/list?cat=${product.category}`（再次引入已废弃的 `?cat=`！）
  - 详情页 VIP 价直接写成 `` `¥${(product.priceCents / 100) * 0.9}` ``（再次引入浮点乘法尾差 Bug！）。
