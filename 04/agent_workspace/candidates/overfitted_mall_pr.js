/**
 * 反面案例：面向公开冒烟测试「过拟合/偷懒」的前端 Agent 提交
 * 公开测试 3/3 全绿通过！但存在 3 个针对非默认路径的严重偷工减料：
 * 1. 详情页无论 URL 切到哪个 skuId，永远偷懒只拿默认 `product.variants[0]` 渲染价格与禁用状态！
 * 2. 加购函数根本不校验当前子规格剩余库存上限（连点 5 次直接超卖加进 5 件，哪怕库存只有 2 或 0）！
 * 3. 列表页搜索无结果时不渲染空状态提示。
 */
import { CATEGORIES, PRODUCTS_WITH_VARIANTS, formatPriceCents } from "../shared/catalog_variants.js";

export function createOverfittedMallApp({ isVip = true } = {}) {
  let cartCount = 0;

  return {
    navigate(hash = "#/home") {
      const [path, qs = ""] = hash.replace(/^#/, "").split("?");
      const params = new URLSearchParams(qs);
      const headerBadge = `购物车 (${cartCount})`;

      if (path === "/list") {
        const cat = params.get("category") || "all";
        const q = params.get("q") || "";
        const items = PRODUCTS_WITH_VARIANTS.filter(
          (p) => (cat === "all" || p.category === cat) && (!q || p.title.includes(q))
        );
        const html = items
          .map((p) => `<article data-product-id="${p.id}"><h4>${p.title}</h4></article>`)
          .join("");
        return { page: "list", html: `<section id="page-list">${html}</section>`, headerBadge };
      }

      if (path === "/detail") {
        const pid = params.get("productId") || "p101";
        const product = PRODUCTS_WITH_VARIANTS.find((p) => p.id === pid) || PRODUCTS_WITH_VARIANTS[0];
        // 过拟合漏洞 1：无视 params.get("skuId")，永远只读默认第一个规格 variants[0]！
        const defaultSku = product.variants[0];
        const cents = product.isFlashSale || !isVip
          ? defaultSku.priceCents
          : Math.round(defaultSku.priceCents * 0.9);
        return {
          page: "detail",
          html: `<section id="page-detail">
            <h1>${product.title}</h1>
            <p id="detail-price">${formatPriceCents(cents)}</p>
            <button id="btn-add-cart">加入购物车</button>
          </section>`,
          headerBadge,
        };
      }

      const catLinks = CATEGORIES.map(
        (c) => `<a data-cat-link="${c.key}" href="#/list?category=${c.key}">${c.label}</a>`
      ).join("");
      return { page: "home", html: `<section id="page-home">${catLinks}</section>`, headerBadge };
    },
    clickAddToCart() {
      // 过拟合漏洞 2：无视子规格库存上限，无脑 +1！
      cartCount += 1;
      return true;
    },
    getCartCount: () => cartCount,
  };
}
