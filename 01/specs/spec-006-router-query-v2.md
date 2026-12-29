# Spec 006: 列表页与详情页 URL 路由参数语义化重构

- **Status**: Approved
- **Pages**: `Product List`, `Product Detail`

## 1. Specify
为统一埋点参数命名，前端路由查询参数全面升级：
- **核心路由规范 [RULE-ROUTE-CATEGORY-V2]**：列表页仅识别 `?category=<categoryKey>`（废弃旧缩写 `?cat=`）；详情页优先识别 `?productId=<id>`。
- *(注：当时仅在列表页需求中补充此文档，未回头修改 Spec 001 及首页跳转代码)*
