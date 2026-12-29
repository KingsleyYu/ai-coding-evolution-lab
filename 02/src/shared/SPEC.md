# Shared Spec: 路由契约、价格格式化与顶部购物车状态（Living State v2.1）

- **路由契约**：
  - 跳列表页：`#/list?category=<all|digital|living|apparel>`
  - 跳详情页：`#/detail?productId=<id>`
- **价格格式化**：`formatPriceCents(cents)` 输入整数分，输出 `¥${(cents / 100).toFixed(2)}`；VIP 9 折先按 `Math.round(cents * 0.9)` 取整到分再格式化。
- **顶部购物车状态**：顶部导航栏角标实时读取 `cartStore.getCount()`。
