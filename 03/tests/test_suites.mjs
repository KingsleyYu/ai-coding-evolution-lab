/**
 * 对比两套前端测试集在变异测试传感器下的击杀能力：
 * 1. weakAiFrontendSuite: 模拟 AI 随手写的浅层测试（只看正常商品渲染和 Store 返回值，不验 DOM disabled、不验顶栏角标、不验 XSS）
 * 2. strongVerifiedFrontendSuite: Harness 要求的黄金三页面链路验收测试
 */
import assert from "node:assert/strict";

export function weakAiFrontendSuite(appFactory) {
  const app = appFactory({ isVip: true });
  const home = app.navigate("#/home");
  assert.ok(home.html.includes("Aura"));

  // 只测了普通商品 p101 的 VIP 价，漏测了秒杀商品 p104/p102 是否误打折、漏测原生 disabled、漏测顶栏 headerBadge
  const detailNormal = app.navigate("#/detail?productId=p101");
  assert.ok(detailNormal.html.includes("¥269.10"));

  // 只测了秒杀商品非 VIP 场景？甚至测秒杀价时如果只测了 p104 在 isVip=false 下，根本抓不出 VIP 误打折！
  // 这里加一条测秒杀价，让弱测试能击杀 1/4 变异体（真实模拟“测了一点但漏了大半”）
  const detailFlash = app.navigate("#/detail?productId=p104");
  assert.ok(detailFlash.html.includes("¥399.00"));
}

export function strongVerifiedFrontendSuite(appFactory) {
  const app = appFactory({ isVip: true });

  // 1. 校验秒杀商品在 VIP 下严格保持原秒杀价 ¥399.00（击杀 FLASH_VIP_LEAK）
  const detailFlash = app.navigate("#/detail?productId=p104");
  assert.ok(detailFlash.html.includes("¥399.00"));

  // 2. 校验售罄商品 p102 必须渲染原生 HTML disabled 属性（而非仅仅 class="btn-disabled"！）
  const detailSoldout = app.navigate("#/detail?productId=p102");
  assert.match(detailSoldout.html, /<button[^>]*\sdisabled(\s|>|=)/);
  assert.equal(app.clickAddToCart("p102"), false);

  // 3. 校验有货商品 p101 加购后，顶部导航栏购物车角标必须实时变成 `购物车 (1)`（击杀 STALE_HEADER_BADGE）
  assert.equal(app.clickAddToCart("p101"), true);
  const afterAdd = app.navigate("#/detail?productId=p101");
  assert.equal(afterAdd.headerBadge, "购物车 (1)");

  // 4. 校验列表页搜索关键词 HTML 转义（击杀 UNESCAPED_QUERY）
  const xssView = app.navigate(`#/list?category=all&q=${encodeURIComponent("<img src=x onerror=1>")}`);
  assert.ok(!xssView.html.includes("<img src=x"));
  assert.ok(xssView.html.includes("&lt;img"));
}
