# Mall Pages Living State Spec v3.0（含机器反腐化对账元数据）

<!-- SPEC_META: {"categories": ["digital", "living", "apparel"], "vipRatePercent": 90} -->

## 三页面当前生效契约
1. **首页 (`Home`)**：严格渲染 `digital`、`living`、`apparel` 三大分类入口（跳转 `#/list?category=<key>`）及主推卡片。
2. **商品列表页 (`Product List`)**：支持分类筛选、价格升降序（不污染源数组）与搜索空状态友好提示。
3. **商品详情页 (`Product Detail`)**：
   - 支持通过 `?productId=<id>&skuId=<skuId>` 切换子规格（默认选中首个子规格）。
   - 价格与库存必须随当前选中子规格实时联动；非秒杀品 VIP 享 `90%` 折（整数分四舍五入），秒杀品不叠加折扣。
   - 当前子规格 `stock === 0` 或购物车内该规格数量已达 `stock` 上限时，加购按钮必须渲染原生 `disabled` 并阻断超卖加购。
