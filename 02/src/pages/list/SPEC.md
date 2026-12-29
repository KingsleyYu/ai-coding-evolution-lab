# Product List Page Spec: 商品列表页（Living State v2.2）

- 读取 URL 查询参数 `category`（默认 `all`）与 `sort`（`default` | `price_asc` | `price_desc`）。
- 排序不得破坏默认推荐顺序；当 `sort=default` 时必须保持商品目录原始推荐顺序。
- `stock === 0` 商品卡片展示「已售罄」标签。点击卡片跳转 `#/detail?productId=<id>`。
