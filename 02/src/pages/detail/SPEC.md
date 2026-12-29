# Product Detail Page Spec: 商品详情页（Living State v2.3）

- 读取 URL 查询参数 `productId` 渲染商品详情，点击「返回同分类列表」跳转 `#/list?category=<product.category>`。
- **价格展示**：`isFlashSale === true` 时固定展示原秒杀价（不叠加 VIP 9 折）；普通商品在 VIP 下展示 9 折价（整数分四舍五入）。
- **售罄与加购**：`stock === 0` 时按钮禁用且禁止加购；有库存商品加购成功后实时同步顶部购物车角标。
