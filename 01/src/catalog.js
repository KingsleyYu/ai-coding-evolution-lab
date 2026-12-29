/**
 * Stage 01 商城商品源数据（首页、列表页、详情页共用）
 */
export const CATEGORIES = [
  { key: "digital", label: "极简数码", subtitle: "桌面声学与效率工具" },
  { key: "living", label: "器物家居", subtitle: "自然材质与香氛照明" },
  { key: "apparel", label: "机能服饰", subtitle: "全天候轻量通勤系列" },
];

export const PRODUCTS = [
  {
    id: "p101",
    title: "Aura Studio 桌面无线监听音箱",
    category: "digital",
    priceCents: 29900, // 299.00 元 -> 若浮点 * 0.9 会变成 269.10000000000003!
    stock: 8,
    isFlashSale: false,
    summary: "铝合金一体腔体，支持无损低延迟连接。",
  },
  {
    id: "p102",
    title: "北纬 45° 雪松陶瓷扩香台灯（限时秒杀）",
    category: "living",
    priceCents: 19900,
    stock: 0, // 已售罄秒杀品！用于检验 0 库存拦截与秒杀禁折
    isFlashSale: true,
    summary: "手作粗陶灯座，微温静音扩香。",
  },
  {
    id: "p103",
    title: "AeroShell 三防超轻通勤风衣",
    category: "apparel",
    priceCents: 45900,
    stock: 15,
    isFlashSale: false,
    summary: "210g 便携收纳，防泼水透气微孔膜。",
  },
  {
    id: "p104",
    title: "KeyFlow 68 键矮轴机械键盘",
    category: "digital",
    priceCents: 39900,
    stock: 5,
    isFlashSale: true,
    summary: "Gasket 结构静音轴体，双模长续航。",
  },
];
