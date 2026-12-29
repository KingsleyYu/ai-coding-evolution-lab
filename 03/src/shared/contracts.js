/**
 * 场景示例 1：前馈引导（Feedforward Guide）—— 跨页路由契约、深度冻结数据源与安全格式化工具
 */

export function deepFreeze(obj) {
  if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      deepFreeze(obj[key]);
    }
  }
  return obj;
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatPriceCents(cents) {
  if (!Number.isInteger(cents) || cents < 0) {
    throw new TypeError(`priceCents 必须是非负整数分，实际收到: ${cents}`);
  }
  const yuan = Math.floor(cents / 100);
  const fen = String(cents % 100).padStart(2, "0");
  return `¥${yuan}.${fen}`;
}

export function calcDisplayPriceCents(product, isVip) {
  if (!Number.isInteger(product.priceCents) || product.priceCents < 0) {
    throw new TypeError("商品 priceCents 非法");
  }
  if (product.isFlashSale || !isVip) {
    return product.priceCents;
  }
  return Math.floor((product.priceCents * 90 + 50) / 100);
}

// 类型化跨页面路由构造器：杜绝首页/列表/详情手拼 ?cat= vs ?category= 不一致
export const Routes = deepFreeze({
  toHome() {
    return "#/home";
  },
  toList({ category = "all", sort = "default", q = "" } = {}) {
    const params = new URLSearchParams();
    params.set("category", category);
    if (sort !== "default") params.set("sort", sort);
    if (q) params.set("q", q);
    return `#/list?${params.toString()}`;
  },
  toDetail({ productId }) {
    if (!productId) throw new Error("Routes.toDetail 缺少 productId");
    const params = new URLSearchParams({ productId });
    return `#/detail?${params.toString()}`;
  },
});

export const FROZEN_CATEGORIES = deepFreeze([
  { key: "digital", label: "极简数码", subtitle: "桌面声学与效率工具" },
  { key: "living", label: "器物家居", subtitle: "自然材质与香氛照明" },
  { key: "apparel", label: "机能服饰", subtitle: "全天候轻量通勤系列" },
]);

export const FROZEN_PRODUCTS = deepFreeze([
  {
    id: "p101",
    title: "Aura Studio 桌面无线监听音箱",
    category: "digital",
    priceCents: 29900,
    stock: 8,
    isFlashSale: false,
    summary: "铝合金一体腔体，支持无损低延迟连接。",
  },
  {
    id: "p102",
    title: "北纬 45° 雪松陶瓷扩香台灯",
    category: "living",
    priceCents: 19900,
    stock: 0,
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
]);

export function createCartStore() {
  const items = new Map();
  return {
    addItem(product) {
      if (!product || product.stock <= 0) {
        return false;
      }
      const current = items.get(product.id) || 0;
      if (current >= product.stock) {
        return false;
      }
      items.set(product.id, current + 1);
      return true;
    },
    getCount() {
      let total = 0;
      for (const qty of items.values()) total += qty;
      return total;
    },
  };
}
