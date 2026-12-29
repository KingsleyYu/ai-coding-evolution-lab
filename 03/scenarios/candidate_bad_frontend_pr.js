/**
 * 反面场景（Candidate A）：模拟 AI 第一次提交的违规页面代码
 * 包含：直接访问 localStorage、手拼旧路由 `?cat=`、私自写浮点 `* 0.9` 与 `.toFixed(2)`、直接原地 `.sort()`
 * -> 将在 Stage 03 被静态 Linter + 冻结数组契约瞬间拦截！
 */
import { FROZEN_PRODUCTS } from "../src/shared/contracts.js";

export function createBadCandidateMallApp() {
  const rawStorage = { items: [] };

  return {
    navigate(hash = "#/home") {
      if (hash.startsWith("#/list")) {
        // 违规 1：直接在冻结源数组上调用原地 .sort() -> 静态扫描拦截 + 运行时 TypeError 双重封死！
        FROZEN_PRODUCTS.sort((a, b) => a.priceCents - b.priceCents);
      }
      // 违规 2 & 3：手拼旧路由 ?cat= 且在 UI 层私自做浮点 * 0.9 / 100.toFixed(2)
      const p = FROZEN_PRODUCTS[0];
      const badPrice = ((p.priceCents / 100) * 0.9).toFixed(2);
      return {
        page: "home",
        html: `<a href="#/list?cat=digital">数码</a><span>¥${badPrice}</span>`,
        headerBadge: "购物车 (0)",
      };
    },
    clickAddToCart(pid) {
      // 违规 4：绕过 cartStore 直接写底层 rawStorage / localStorage
      rawStorage.items.push(pid);
    },
    getCartCount() {
      return 0;
    },
  };
}
