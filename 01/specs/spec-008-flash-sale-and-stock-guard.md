# Spec 008: 大促秒杀商品互斥与零库存强拦截规范

- **Status**: Approved
- **Pages**: `Home`, `Product Detail`

## 1. Specify
针对限时秒杀商品（`isFlashSale === true`）及缺货商品风控收紧：
- **核心权益互斥 [RULE-VIP-EXCLUDE-FLASH]**：秒杀商品已是底价，**严禁在详情页叠加 VIP 9 折**！
- **核心库存红线 [RULE-SOLDOUT-HARD-DISABLE]**：彻底下线预订模式！任何商品当 `stock === 0` 时，详情页加购按钮必须渲染原生 `disabled` 属性，且点击严禁增加购物车数量。
- *(注：与 Spec 004 和 Spec 005 直接相反，但旧文档仍处于 Approved 状态)*
