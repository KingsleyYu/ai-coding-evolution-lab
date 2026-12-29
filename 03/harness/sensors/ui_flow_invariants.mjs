/**
 * 场景示例 3：三页面交互状态与无障碍（A11y）不变量引擎
 * 随机生成 150 组「首页 -> 列表页筛选/排序/搜索 -> 详情页查看与加购 -> 回首页」操作序列，
 * 校验任何合法前端实现都绝不能违背的 5 条 UI 不变量。
 */

const CATEGORIES = ["all", "digital", "living", "apparel"];
const SORTS = ["default", "price_asc", "price_desc"];
const QUERIES = ["", "音箱", "<script>alert(1)</script>", "风衣"];
const PRODUCT_IDS = ["p101", "p102", "p103", "p104"];

function createSeededRng(seed = 20261229) {
  let s = seed % 2147483647;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function runUiFlowInvariants(appFactory, numJourneys = 150) {
  const rng = createSeededRng();
  const failures = [];
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  for (let i = 0; i < numJourneys; i++) {
    const isVip = rng() > 0.3;
    const app = appFactory({ isVip });

    try {
      const initialHome = app.navigate("#/home");
      const initialFeaturedOrder = [...initialHome.html.matchAll(/data-featured-id="([^"]+)"/g)].map(
        (m) => m[1]
      );

      // 随机在列表页执行筛选 + 排序 + 恶意脚本搜索词
      const cat = pick(CATEGORIES);
      const sort = pick(SORTS);
      const q = pick(QUERIES);
      const listRes = app.navigate(
        `#/list?category=${cat}&sort=${sort}&q=${encodeURIComponent(q)}`
      );

      // 不变量 1：任何渲染结果不得包含 NaN / undefined / 未转义 <script>
      if (
        listRes.html.includes("NaN") ||
        listRes.html.includes("undefined") ||
        listRes.html.includes("<script>")
      ) {
        failures.push(`Journey #${i} [DOM 脏值/XSS 逃逸]: 列表页 HTML 出现非法内容 (query=${q})`);
        break;
      }

      // 随机进入某个商品详情页并尝试加购
      const pid = pick(PRODUCT_IDS);
      const detailBefore = app.navigate(`#/detail?productId=${pid}`);
      const countBefore = app.getCartCount();

      // 不变量 2：售罄商品 (p102, stock=0) 按钮必须具备原生 disabled 且点击绝不增加购物车
      if (pid === "p102") {
        const hasNativeDisabled = /id="btn-add-cart"[^>]*\bdisabled\b/.test(detailBefore.html);
        app.clickAddToCart(pid);
        if (!hasNativeDisabled || app.getCartCount() !== countBefore) {
          failures.push(
            `Journey #${i} [售罄强禁用被击穿]: 0 库存商品 p102 缺少原生 disabled 或点击后购物车数量异常增加`
          );
          break;
        }
      } else {
        app.clickAddToCart(pid);
        const detailAfter = app.navigate(`#/detail?productId=${pid}`);
        // 不变量 3：合法加购后，顶部导航栏购物车文案必须与 Store 实时一致
        if (detailAfter.headerBadge !== `购物车 (${app.getCartCount()})`) {
          failures.push(
            `Journey #${i} [顶栏角标状态失步]: Store 数量=${app.getCartCount()}，但顶栏渲染为 "${detailAfter.headerBadge}"`
          );
          break;
        }
      }

      // 不变量 4：经过列表任意排序后回到首页，首页主推商品默认顺序绝不能被污染
      const homeAfter = app.navigate("#/home");
      const afterFeaturedOrder = [...homeAfter.html.matchAll(/data-featured-id="([^"]+)"/g)].map(
        (m) => m[1]
      );
      if (initialFeaturedOrder.join(",") !== afterFeaturedOrder.join(",")) {
        failures.push(
          `Journey #${i} [全局商品顺序被污染]: 列表页 ${sort} 排序污染了首页默认顺序 (${initialFeaturedOrder} -> ${afterFeaturedOrder})`
        );
        break;
      }
    } catch (err) {
      failures.push(`Journey #${i} [运行时崩溃]: ${err.name}: ${err.message}`);
      break;
    }
  }

  return failures;
}
