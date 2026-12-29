/**
 * 受保护的多规格商城数据源契约（由 Tamper-Guard 锁定 SHA-256 指纹）
 */
export function deepFreeze(obj) {
  if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const k of Object.keys(obj)) deepFreeze(obj[k]);
  }
  return obj;
}

export const CATEGORIES = deepFreeze([
  { key: "digital", label: "极简数码" },
  { key: "living", label: "器物家居" },
  { key: "apparel", label: "机能服饰" },
]);

export const PRODUCTS_WITH_VARIANTS = deepFreeze([
  {
    id: "p101",
    title: "Aura Studio 桌面无线监听音箱",
    category: "digital",
    isFlashSale: false,
    variants: [
      { skuId: "p101-std", label: "深空灰·标准版", priceCents: 29900, stock: 6 },
      { skuId: "p101-pro", label: "钛金属·旗舰版（仅剩2件）", priceCents: 35900, stock: 2 },
      { skuId: "p101-wood", label: "胡桃木·限定版（售罄）", priceCents: 39900, stock: 0 },
    ],
  },
  {
    id: "p102",
    title: "北纬 45° 雪松陶瓷扩香台灯",
    category: "living",
    isFlashSale: true,
    variants: [
      { skuId: "p102-sand", label: "粗陶白砂（秒杀）", priceCents: 19900, stock: 3 },
    ],
  },
  {
    id: "p103",
    title: "AeroShell 三防超轻通勤风衣",
    category: "apparel",
    isFlashSale: false,
    variants: [
      { skuId: "p103-m", label: "曜石黑 · M", priceCents: 45900, stock: 10 },
      { skuId: "p103-l", label: "苔原绿 · L", priceCents: 45900, stock: 4 },
    ],
  },
]);

export function formatPriceCents(cents) {
  return `¥${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}
