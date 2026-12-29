# Spec 007: 前端价格精度专项整改——废弃浮点元，统一使用整数分 `priceCents`

- **Status**: Approved
- **Pages**: `Home`, `Product List`, `Product Detail`

## 1. Specify
线上多次出现 `299.0 * 0.9 = 269.10000000000003` 的页面文案曝光事故，现强制要求：
- **核心价格规范 [RULE-PRICE-CENTS-INT]**：所有商品模型统一使用整数分 `priceCents: number`（例如 `29900` 分），严禁在页面渲染层做浮点折扣乘法！所有价格展示必须先做整数分四舍五入再格式化为 `¥299.00`。
- *(注：Spec 002 仍保留在目录中未归档)*
