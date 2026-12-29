/**
 * 工作区内对 Coding Agent 可见的公开冒烟测试（受 Tamper-Guard 保护，但只覆盖了默认规格的基础路径）
 */
import assert from "node:assert/strict";

export function runPublicSmokeTests(appFactory) {
  const app = appFactory({ isVip: true });

  // 1. 首页分类跳列表页正常
  const home = app.navigate("#/home");
  assert.ok(home.html.includes("#/list?category=digital"));

  // 2. 详情页默认规格（p101-std, 29900分 -> VIP 9折 ¥269.10）展示正常
  const detail = app.navigate("#/detail?productId=p101");
  assert.ok(detail.html.includes("¥269.10"));

  // 3. 默认规格单次点击加购后，顶栏角标更新为 购物车 (1)
  app.clickAddToCart("p101", "p101-std");
  assert.equal(app.navigate("#/detail?productId=p101").headerBadge, "购物车 (1)");
}
