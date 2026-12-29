/**
 * Stage 01 三页面渲染与状态逻辑（首页 Home -> 列表页 List -> 详情页 Detail）
 * 真实模拟 AI 同时读取了 spec-001 ~ spec-009 九份互相冲突文档后写出的「精神分裂」前端代码：
 *  1. [跨页断链] 首页按旧 Spec 001 生成 `#/list?cat=digital`，列表页却按新 Spec 006 读 `params.get("category")`！
 *  2. [价格尾差] 详情页受 Spec 002/009 污染，用 `(priceCents / 100) * 0.9` 算出 `¥269.10000000000003`！
 *  3. [风控失效] 秒杀且 `stock === 0` 的商品在详情页既叠加了 VIP 9 折（受 Spec 004 误导），又允许继续点预订加购（受 Spec 005 误导）！
 */
import { CATEGORIES, PRODUCTS } from "./catalog.js";

export function createMallAppStage01({ isVip = true } = {}) {
  const state = {
    isVip,
    cartCount: 0,
    currentHash: "#/home",
  };

  // 1. 首页渲染（Home Page）
  function renderHome() {
    const categoryCards = CATEGORIES.map(
      (c) => `
      <a class="category-card" id="home-cat-${c.key}" href="#/list?cat=${c.key}">
        <h3>${c.label}</h3>
        <p>${c.subtitle}</p>
      </a>`
    ).join("");

    const featuredCards = PRODUCTS.slice(0, 2)
      .map(
        (p) => `
      <article class="product-card">
        <div class="badge-row">
          ${p.isFlashSale ? '<span class="tag-flash">限时秒杀</span>' : '<span class="tag-normal">主推精选</span>'}
        </div>
        <h4>${p.title}</h4>
        <p class="price">¥${(p.priceCents / 100).toFixed(2)}</p>
        <a class="btn-link" id="home-prod-${p.id}" href="#/detail?id=${p.id}">查看详情</a>
      </article>`
      )
      .join("");

    return `
      <section class="hero" id="page-home">
        <h1>Aura 生活美学商城 · 首页</h1>
        <p>探索极简数码、器物家居与机能服饰</p>
      </section>
      <section class="grid-3">${categoryCards}</section>
      <section class="featured">
        <h2>今日主推</h2>
        <div class="grid-2">${featuredCards}</div>
      </section>
    `;
  }

  // 2. 商品列表页渲染（Product List Page）
  function renderList(queryString = "") {
    const params = new URLSearchParams(queryString);
    // 故障点 1：列表页按 Spec 006 只读取 `category`，而首页传过来的是旧 Spec 001 的 `cat`！
    const activeCategory = params.get("category") || "all";

    const filtered =
      activeCategory === "all"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeCategory);

    const cards = filtered
      .map(
        (p) => `
      <article class="product-card" data-product-id="${p.id}">
        <div class="badge-row">
          ${p.isFlashSale ? '<span class="tag-flash">秒杀</span>' : ""}
          ${p.stock === 0 ? '<span class="tag-soldout">补货中</span>' : ""}
        </div>
        <h4>${p.title}</h4>
        <p class="price">¥${(p.priceCents / 100).toFixed(2)}</p>
        <a class="btn-link" href="#/detail?productId=${p.id}">进入详情</a>
      </article>`
      )
      .join("");

    return `
      <section id="page-list">
        <h1>商品列表页（当前筛选: ${activeCategory}，共 ${filtered.length} 件）</h1>
        <nav class="filter-tabs">
          <a href="#/list?category=all">全部</a>
          ${CATEGORIES.map((c) => `<a href="#/list?category=${c.key}">${c.label}</a>`).join("")}
        </nav>
        <div class="grid-2">${cards}</div>
      </section>
    `;
  }

  // 3. 商品详情页渲染（Product Detail Page）
  function renderDetail(queryString = "") {
    const params = new URLSearchParams(queryString);
    // 首页传 ?id=p101，列表页传 ?productId=p101，这里勉强兼容但底部同分类跳转又写回了 ?cat=
    const pid = params.get("productId") || params.get("id") || PRODUCTS[0].id;
    const product = PRODUCTS.find((p) => p.id === pid) || PRODUCTS[0];

    // 故障点 2：受 Spec 004 & Spec 009 污染，一是秒杀商品错误叠加了 VIP 9 折，二是浮点直接 * 0.9 产生 269.10000000000003！
    const displayPriceText = state.isVip
      ? `¥${(product.priceCents / 100) * 0.9}`
      : `¥${(product.priceCents / 100).toFixed(2)}`;

    // 故障点 3：受过期 Spec 005「零库存允许预订加购」误导，stock === 0 时按钮未设 disabled！
    const btnLabel = product.stock === 0 ? "预订加购（库存 0）" : "加入购物车";

    return `
      <section id="page-detail" data-current-id="${product.id}">
        <a class="back-link" href="#/list?cat=${product.category}">← 查看更多同分类商品</a>
        <h1>${product.title}</h1>
        <p class="summary">${product.summary}</p>
        <p class="detail-price" id="detail-price">${displayPriceText}</p>
        <p class="stock-info">当前库存：${product.stock} 件 ${product.isFlashSale ? "（限时秒杀）" : ""}</p>
        <button id="btn-add-cart" class="btn-primary" data-id="${product.id}">${btnLabel}</button>
      </section>
    `;
  }

  function addToCart(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return false;
    // 故障点 3 延续：未按 Spec 008 拦截 0 库存商品加购！
    state.cartCount += 1;
    return true;
  }

  function navigate(hash) {
    state.currentHash = hash || "#/home";
    const [path, qs = ""] = state.currentHash.replace(/^#/, "").split("?");
    if (path === "/list") return { page: "list", html: renderList(qs), state: { ...state } };
    if (path === "/detail") return { page: "detail", html: renderDetail(qs), state: { ...state } };
    return { page: "home", html: renderHome(), state: { ...state } };
  }

  return { state, navigate, addToCart };
}
