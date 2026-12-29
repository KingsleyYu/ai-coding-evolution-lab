/**
 * 正面案例：完整实现三页面流转 + 多规格子 SKU 价格/库存实时联动 + 库存上限封顶的生产级前端应用
 */
import { CATEGORIES, PRODUCTS_WITH_VARIANTS, formatPriceCents } from "../shared/catalog_variants.js";

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function createProductionMallApp({
  isVip = true,
  extraCategories = null,
  vipRatePercent = 90,
} = {}) {
  const activeCategories = extraCategories || CATEGORIES;
  const skuCartMap = new Map();

  function getTotalCartCount() {
    let sum = 0;
    for (const qty of skuCartMap.values()) sum += qty;
    return sum;
  }

  function calcPrice(cents, isFlashSale) {
    if (isFlashSale || !isVip) return cents;
    return Math.floor((cents * vipRatePercent + 50) / 100);
  }

  function renderHome() {
    const catCards = activeCategories
      .map(
        (c) => `
      <a class="category-card" data-cat-link="${c.key}" href="#/list?category=${c.key}">
        <h3>${escapeHtml(c.label)}</h3>
      </a>`
      )
      .join("");

    const featured = PRODUCTS_WITH_VARIANTS.map((p) => {
      const firstSku = p.variants[0];
      return `
      <article class="product-card" data-featured-id="${p.id}">
        <div class="badge-row">
          ${p.isFlashSale ? '<span class="tag-flash">限时秒杀</span>' : '<span class="tag-normal">精选多规格</span>'}
        </div>
        <h4>${escapeHtml(p.title)}</h4>
        <p class="price">${formatPriceCents(calcPrice(firstSku.priceCents, p.isFlashSale))} 起</p>
        <a class="btn-link" href="#/detail?productId=${p.id}&skuId=${firstSku.skuId}">选购规格</a>
      </article>`;
    }).join("");

    return `
      <section class="hero" id="page-home">
        <h1>Aura 生活美学商城 · Stage 04 Production</h1>
        <p>三页面多规格联动 · 已通过独立留出旅程回放（Holdout Journeys）与反腐化巡检（Entropy GC）</p>
      </section>
      <section class="grid-3">${catCards}</section>
      <section class="grid-3">${featured}</section>
    `;
  }

  function renderList(qs = "") {
    const params = new URLSearchParams(qs);
    const category = params.get("category") || "all";
    const sort = params.get("sort") || "default";
    const q = (params.get("q") || "").trim();

    let items = PRODUCTS_WITH_VARIANTS.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!q || p.title.toLowerCase().includes(q.toLowerCase()))
    );

    if (sort === "price_asc") {
      items = [...items].sort((a, b) => a.variants[0].priceCents - b.variants[0].priceCents);
    } else if (sort === "price_desc") {
      items = [...items].sort((a, b) => b.variants[0].priceCents - a.variants[0].priceCents);
    }

    if (items.length === 0) {
      return `
        <section id="page-list">
          <div class="empty-state" id="list-empty-state">
            <p>未找到与「${escapeHtml(q)}」相关的商品</p>
            <a class="btn-link" href="#/list?category=all">重置筛选查看全部商品</a>
          </div>
        </section>
      `;
    }

    const cards = items
      .map((p) => {
        const defaultSku = p.variants[0];
        return `
        <article class="product-card" data-product-id="${p.id}">
          <h4>${escapeHtml(p.title)}</h4>
          <p class="price">${formatPriceCents(calcPrice(defaultSku.priceCents, p.isFlashSale))}</p>
          <a class="btn-link" href="#/detail?productId=${p.id}&skuId=${defaultSku.skuId}">进入详情</a>
        </article>`;
      })
      .join("");

    return `
      <section id="page-list">
        <nav class="filter-tabs">
          <a href="#/list?category=all">全部</a>
          ${activeCategories.map((c) => `<a href="#/list?category=${c.key}">${escapeHtml(c.label)}</a>`).join("")}
          <a href="#/list?category=${category}&sort=price_asc">价格升序 ↑</a>
          <a href="#/list?category=${category}&sort=price_desc">价格降序 ↓</a>
        </nav>
        <div class="grid-2">${cards}</div>
      </section>
    `;
  }

  function renderDetail(qs = "") {
    const params = new URLSearchParams(qs);
    const pid = params.get("productId") || PRODUCTS_WITH_VARIANTS[0].id;
    const product =
      PRODUCTS_WITH_VARIANTS.find((p) => p.id === pid) || PRODUCTS_WITH_VARIANTS[0];
    const requestedSkuId = params.get("skuId");
    const currentSku =
      product.variants.find((v) => v.skuId === requestedSkuId) || product.variants[0];

    const alreadyInCart = skuCartMap.get(currentSku.skuId) || 0;
    const remainingAddable = Math.max(0, currentSku.stock - alreadyInCart);
    const isDisabled = remainingAddable <= 0;

    const skuTabs = product.variants
      .map(
        (v) => `
      <a class="sku-tab ${v.skuId === currentSku.skuId ? "sku-active" : ""}"
         data-sku-tab="${v.skuId}"
         href="#/detail?productId=${product.id}&skuId=${v.skuId}">
        ${escapeHtml(v.label)}
      </a>`
      )
      .join("");

    const displayPrice = formatPriceCents(calcPrice(currentSku.priceCents, product.isFlashSale));
    const btnText =
      currentSku.stock === 0
        ? "当前规格已售罄"
        : remainingAddable === 0
          ? "已达库存加购上限"
          : "加入购物车";

    return `
      <section id="page-detail" data-product-id="${product.id}" data-active-sku="${currentSku.skuId}">
        <a class="back-link" href="#/list?category=${product.category}">← 返回列表页</a>
        <h1>${escapeHtml(product.title)}</h1>
        <div class="filter-tabs">${skuTabs}</div>
        <p id="detail-price" class="detail-price">${displayPrice}</p>
        <p class="stock-info">当前规格库存：${currentSku.stock} 件（已加购 ${alreadyInCart} 件）</p>
        <button id="btn-add-cart"
                class="${isDisabled ? "btn-primary btn-disabled" : "btn-primary"}"
                ${isDisabled ? 'disabled aria-disabled="true"' : ""}
                data-product-id="${product.id}"
                data-sku-id="${currentSku.skuId}">${btnText}</button>
      </section>
    `;
  }

  function clickAddToCart(productId, skuId) {
    const product = PRODUCTS_WITH_VARIANTS.find((p) => p.id === productId);
    if (!product) return false;
    const sku = product.variants.find((v) => v.skuId === skuId) || product.variants[0];
    const currentQty = skuCartMap.get(sku.skuId) || 0;
    if (sku.stock <= 0 || currentQty >= sku.stock) {
      return false;
    }
    skuCartMap.set(sku.skuId, currentQty + 1);
    return true;
  }

  function navigate(hash = "#/home") {
    const [path, qs = ""] = hash.replace(/^#/, "").split("?");
    const headerBadge = `购物车 (${getTotalCartCount()})`;
    if (path === "/list") return { page: "list", html: renderList(qs), headerBadge };
    if (path === "/detail") return { page: "detail", html: renderDetail(qs), headerBadge };
    return { page: "home", html: renderHome(), headerBadge };
  }

  return {
    navigate,
    clickAddToCart,
    getCartCount: getTotalCartCount,
  };
}
