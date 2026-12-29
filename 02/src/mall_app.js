/**
 * Stage 02 三页面商城实现：AI 读取了干净无冲突的子目录 State Spec 后生成的代码。
 * 【相比 01 的显著进步】：
 *  - 首页 -> 列表页 -> 详情页 URL 参数全部统一为 `?category=` 与 `?productId=`，跨页跳转彻底打通！
 *  - 价格统一走 `formatPriceCents()` 整数分四舍五入，彻底消灭 `¥269.10000000000003`，秒杀也不再误打 VIP 折！
 * 【依然逃逸的 3 个前端隐蔽 Bug（缺乏确定性 Harness 约束）】：
 *  1. 列表页排序直接调用了 `products.sort(...)` 原地篡改共享数组 -> 切回默认排序或回首页主推位顺序被永久破坏！
 *  2. 详情页 0 库存按钮只加了 CSS 类 `btn-disabled`（视觉变灰），漏加原生 `disabled` 属性与点击拦截 -> 点灰色按钮照样加购！
 *  3. 详情页加购绕过 `cartStore` 直接写了 `rawStorage.cartItems` -> 导致顶部导航栏的 `headerCartCount` 永远停在 0 不刷新！
 */

export function formatPriceCents(cents) {
  return `¥${(cents / 100).toFixed(2)}`;
}

export function calcDisplayPriceCents(product, isVip) {
  if (product.isFlashSale || !isVip) return product.priceCents;
  return Math.round((product.priceCents * 90) / 100);
}

export function createMallAppStage02({ isVip = true } = {}) {
  const products = [
    { id: "p101", title: "Aura Studio 桌面无线监听音箱", category: "digital", priceCents: 29900, stock: 8, isFlashSale: false },
    { id: "p102", title: "北纬 45° 雪松陶瓷扩香台灯", category: "living", priceCents: 19900, stock: 0, isFlashSale: true },
    { id: "p103", title: "AeroShell 三防超轻通勤风衣", category: "apparel", priceCents: 45900, stock: 15, isFlashSale: false },
    { id: "p104", title: "KeyFlow 68 键矮轴机械键盘", category: "digital", priceCents: 39900, stock: 5, isFlashSale: true },
  ];

  // 共享顶部购物车状态中心 vs 底层裸存储（模拟 localStorage）
  const cartStore = {
    count: 0,
    add() {
      this.count += 1;
    },
    getCount() {
      return this.count;
    },
  };
  const rawStorage = { cartItems: [] };

  function renderHeaderBadge() {
    return `购物车 (${cartStore.getCount()})`;
  }

  function renderHome() {
    const cats = [
      { key: "digital", label: "极简数码" },
      { key: "living", label: "器物家居" },
      { key: "apparel", label: "机能服饰" },
    ];
    // 进步：首页分类链接与列表页统一使用 ?category=
    const catHtml = cats
      .map((c) => `<a id="home-cat-${c.key}" class="category-card" href="#/list?category=${c.key}"><h3>${c.label}</h3></a>`)
      .join("");
    const featuredHtml = products
      .slice(0, 2)
      .map(
        (p) => `<article class="product-card" data-featured-id="${p.id}">
          <h4>${p.title}</h4>
          <p class="price">${formatPriceCents(p.priceCents)}</p>
          <a href="#/detail?productId=${p.id}">查看详情</a>
        </article>`
      )
      .join("");
    return `<section id="page-home"><div class="grid-3">${catHtml}</div><div class="grid-2">${featuredHtml}</div></section>`;
  }

  function renderList(qs = "") {
    const params = new URLSearchParams(qs);
    const category = params.get("category") || "all";
    const sort = params.get("sort") || "default";

    const list = category === "all" ? products : products.filter((p) => p.category === category);

    // 隐蔽 Bug 1：当 category === "all" 时 list 就是 products 原数组引用！`list.sort(...)` 原地篡改了全局商品顺序！
    if (sort === "price_asc") {
      list.sort((a, b) => a.priceCents - b.priceCents);
    } else if (sort === "price_desc") {
      list.sort((a, b) => b.priceCents - a.priceCents);
    }

    const cards = list
      .map(
        (p) => `<article class="product-card" data-product-id="${p.id}">
          ${p.stock === 0 ? '<span class="tag-soldout">已售罄</span>' : ""}
          <h4>${p.title}</h4>
          <p class="price">${formatPriceCents(p.priceCents)}</p>
          <a href="#/detail?productId=${p.id}">进入详情</a>
        </article>`
      )
      .join("");
    return `<section id="page-list">${cards}</section>`;
  }

  function renderDetail(qs = "") {
    const params = new URLSearchParams(qs);
    const pid = params.get("productId") || products[0].id;
    const product = products.find((p) => p.id === pid) || products[0];
    const finalCents = calcDisplayPriceCents(product, isVip);

    // 隐蔽 Bug 2：AI 给售罄按钮加了视觉灰色类 `btn-disabled`，却漏加原生 `disabled` 属性！
    const btnClass = product.stock === 0 ? "btn-primary btn-disabled" : "btn-primary";
    const btnText = product.stock === 0 ? "已售罄" : "加入购物车";

    return `<section id="page-detail">
      <a class="back-link" href="#/list?category=${product.category}">← 返回列表</a>
      <h1>${product.title}</h1>
      <p id="detail-price" class="detail-price">${formatPriceCents(finalCents)}</p>
      <button id="btn-add-cart" class="${btnClass}" data-id="${product.id}">${btnText}</button>
    </section>`;
  }

  function clickAddToCart(productId) {
    // 隐蔽 Bug 2 延续 & Bug 3：既漏了 stock === 0 拦截，又绕过 cartStore 直接写了底层 rawStorage，导致顶部导航栏购物车角标不刷新！
    rawStorage.cartItems.push(productId);
    return { added: true, storageLength: rawStorage.cartItems.length };
  }

  function navigate(hash) {
    const [path, qs = ""] = (hash || "#/home").replace(/^#/, "").split("?");
    if (path === "/list") return { page: "list", html: renderList(qs), headerBadge: renderHeaderBadge() };
    if (path === "/detail") return { page: "detail", html: renderDetail(qs), headerBadge: renderHeaderBadge() };
    return { page: "home", html: renderHome(), headerBadge: renderHeaderBadge() };
  }

  return { navigate, clickAddToCart, rawStorage, cartStore };
}
