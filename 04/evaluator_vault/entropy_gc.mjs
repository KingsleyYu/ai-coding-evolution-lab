/**
 * 独立评估防线 3：前端文档与真实渲染 DOM 反腐化巡检器（Frontend Entropy GC）
 * 自动提取 `pages/SPEC.md` 中的声明元数据（分类列表、VIP 折扣率），与真实渲染出的首页分类链接和详情页价格对账。
 */
import fs from "node:fs";

export function checkFrontendSpecEntropy(specPath, appFactory) {
  const specText = fs.readFileSync(specPath, "utf8");
  const match = specText.match(/<!--\s*SPEC_META:\s*(\{.*?\})\s*-->/);
  if (!match) {
    return ["pages/SPEC.md 缺少 SPEC_META 机器巡检锚点"];
  }

  const meta = JSON.parse(match[1]);
  const drifts = [];
  const app = appFactory({ isVip: true });

  // 探针 1：比对首页真实渲染出的分类导航 key 集合 vs SPEC.md 声明的分类集合
  const homeHtml = app.navigate("#/home").html;
  const renderedCats = [...homeHtml.matchAll(/data-cat-link="([^"]+)"/g)].map((m) => m[1]);
  if (JSON.stringify(renderedCats) !== JSON.stringify(meta.categories)) {
    drifts.push(
      `[页面分类与 SPEC.md 脱节] SPEC.md 声明首页分类为 [${meta.categories.join(", ")}]，但首页实际渲染了 [${renderedCats.join(", ")}]！`
    );
  }

  // 探针 2：比对详情页 p101-std（原价 29900 分）VIP 折后价是否符合 SPEC.md 声明的 vipRatePercent
  const expectedVipCents = Math.floor((29900 * meta.vipRatePercent + 50) / 100);
  const expectedPriceStr = `¥${Math.floor(expectedVipCents / 100)}.${String(expectedVipCents % 100).padStart(2, "0")}`;
  const detailHtml = app.navigate("#/detail?productId=p101&skuId=p101-std").html;
  if (!detailHtml.includes(expectedPriceStr)) {
    drifts.push(
      `[会员折扣与 SPEC.md 脱节] SPEC.md 声明 VIP 折扣率为 ${meta.vipRatePercent}%（期望 ${expectedPriceStr}），但详情页渲染结果不符！`
    );
  }

  return drifts;
}
