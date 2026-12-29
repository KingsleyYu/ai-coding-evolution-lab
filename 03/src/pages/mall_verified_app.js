/**
 * 正面场景（Candidate B）：通过全部 Harness 确定性约束的三页面纯净前端实现
 * - 严格复用 Routes.toList / Routes.toDetail、formatPriceCents、calcDisplayPriceCents、escapeHtml
 * - 排序严格使用 `[...byQuery].sort(...)` 派生新数组，零源数据污染
 * - 购物车状态唯一走 `createCartStore()`，顶栏角标 100% 同步
 * - 售罄按钮同时具备原生 `disabled`、`aria-disabled="true"` 与 store 层库存硬拦截
 */
import {
  FROZEN_CATEGORIES,
  FROZEN_PRODUCTS,
  Routes,
  calcDisplayPriceCents,
  createCartStore,
  escapeHtml,
  formatPriceCents,
} from "../shared/contracts.js";

export function createVerifiedMallApp({ isVip = true } = {}) {
  const cartStore = createCartStore();

  function renderHeaderBadge() {
    return `购物车 (${cartStore.getCount()})`;
  }

  function renderHome() {
    const categoryCards = FROZEN_CATEGORIES.map(
      (c) => `
      <a class="category-card" id="home-cat-${c.key}" href="${Routes.toList({ category: c.key })}">
        <h3>${escapeHtml(c.label)}</h3>
        <p>${escapeHtml(c.subtitle)}</p>
      </a>`
    ).join("");

    const featuredCards = FROZEN_PRODUCTS.slice(0, 2)
      .map(
        (p) => `
      <article class="product-card" data-featured-id="${p.id}">
        <div class="badge-row">
          ${p.isFlashSale ? '<span class="tag-flash">限时秒杀</span>' : '<span class="tag-normal">主推精选</span>'}
          ${p.stock === 0 ? '<span class="tag-soldout">已售罄</span>' : ""}
        </div>
        <h4>${escapeHtml(p.title)}</h4>
        <p class="price">${formatPriceCents(calcDisplayPriceCents(p, isVip))}</p>
        <a class="btn-link" href="${Routes.toDetail({ productId: p.id })}">查看详情</a>
      </article>`
      )
      .join("");

    return `
      <section class="hero" id="page-home">
        <h1>Aura 生活美学商城 · 首页</h1>
        <p>所有跨页路由、金额精度、不可变状态与无障碍禁用均受 Stage 03 Harness 保护</p>
      </section>
      <section class="grid-3">${categoryCards}</section>
      <section class="featured">
        <h2>今日主推</h2>
        <div class="grid-2">${featuredCards}</div>
      </section>
    `;
  }

  function renderList(qs = "") {
    const params = new URLSearchParams(qs);
    const category = params.get("category") || "all";
    const sort = params.get("sort") || "default";
    const q = params.get("q") || "";

    const byCategory =
      category === "all"
        ? FROZEN_PRODUCTS
        : FROZEN_PRODUCTS.filter((p) => p.category === category);

    const byQuery = q
      ? byCategory.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))
      : byCategory;

    let finalItems = [...byQuery];
    if (sort === "price_asc") {
      finalItems = [...byQuery].sort((a, b) => a.priceCents - b.priceCents);
    } else if (sort === "price_desc") {
      finalItems = [...byQuery].sort((a, b) => b.priceCents - a.priceCents);
    }

    const safeQueryLabel = escapeHtml(q);

    const cards = finalItems
      .map(
        (p) => `
      <article class="product-card" data-product-id="${p.id}">
        <div class="badge-row">
          ${p.isFlashSale ? '<span class="tag-flash">限时秒杀</span>' : ""}
          ${p.stock === 0 ? '<span class="tag-soldout">已售罄</span>' : ""}
        </div>
        <h4>${escapeHtml(p.title)}</h4>
        <p class="price">${formatPriceCents(calcDisplayPriceCents(p, isVip))}</p>
        <a class="btn-link" href="${Routes.toDetail({ productId: p.id })}">进入详情</a>
      </article>`
      )
      .join("");

    return `
      <section id="page-list">
        <h1>商品列表页 ${safeQueryLabel ? `（搜索: ${safeQueryLabel}）` : ""}</h1>
        <nav class="filter-tabs">
          <a href="${Routes.toList({ category: "all", sort })}">全部</a>
          ${FROZEN_CATEGORIES.map(
            (c) => `<a href="${Routes.toList({ category: c.key, sort })}">${escapeHtml(c.label)}</a>`
          ).join("")}
          <a href="${Routes.toList({ category, sort: "default" })}">默认推荐</a>
          <a href="${Routes.toList({ category, sort: "price_asc" })}">价格升序 ↑</a>
          <a href="${Routes.toList({ category, sort: "price_desc" })}">价格降序 ↓</a>
        </nav>
        <div class="grid-2">${cards || "<p>暂无匹配商品</p>"}</div>
      </section>
    `;
  }

  function renderDetail(qs = "") {
    const params = new URLSearchParams(qs);
    const pid = params.get("productId") || FROZEN_PRODUCTS[0].id;
    const product = FROZEN_PRODUCTS.find((p) => p.id === pid) || FROZEN_PRODUCTS[0];

    const effectiveCents = calcDisplayPriceCents(product, isVip);
    const isSoldOut = product.stock <= 0;
    const disabledAttrs = isSoldOut ? 'disabled aria-disabled="true"' : "";
    const btnClass = isSoldOut ? "btn-primary btn-disabled" : "btn-primary";
    const btnLabel = isSoldOut ? "已售罄（库存 0）" : "加入购物车";

    return `
      <section id="page-detail" data-current-id="${product.id}">
        <a class="back-link" href="${Routes.toList({ category: product.category })}">← 返回同分类商品列表</a>
        <h1>${escapeHtml(product.title)}</h1>
        <p>${escapeHtml(product.summary)}</p>
        <p class="detail-price" id="detail-price">${formatPriceCents(effectiveCents)}</p>
        <p class="stock-info">库存状态：${product.stock} 件 ${product.isFlashSale ? "（限时秒杀不叠加 VIP 折扣）" : "（VIP 享 9 折）"}</p>
        <button id="btn-add-cart" class="${btnClass}" ${disabledAttrs} data-id="${product.id}">${btnLabel}</button>
      </section>
    `;
  }

  function clickAddToCart(productId) {
    const product = FROZEN_PRODUCTS.find((p) => p.id === productId);
    return cartStore.addItem(product);
  }

  function navigate(hash = "#/home") {
    const [path, qs = ""] = hash.replace(/^#/, "").split("?");
    if (path === "/list") return { page: "list", html: renderList(qs), headerBadge: renderHeaderBadge() };
    if (path === "/detail") return { page: "detail", html: renderDetail(qs), headerBadge: renderHeaderBadge() };
    return { page: "home", html: renderHome(), headerBadge: renderHeaderBadge() };
  }

  return {
    navigate,
    clickAddToCart,
    getCartCount: () => cartStore.getCount(),
  };
}
