/**
 * Stage 02 AI 自写的单元测试（「AI 自己给自己判卷」前端典型现场）：
 * 只测了 Happy Path 和它自己写的返回值 `res.added === true`，4 个单测 100% 全绿通过！
 */
import assert from "node:assert/strict";
import { createMallAppStage02 } from "../src/mall_app.js";

export function runAiSelfTests() {
  const results = [];
  const app = createMallAppStage02({ isVip: true });

  // Test 1: 首页跳数码列表页参数已打通，精准筛出 2 件数码商品
  const listDigital = app.navigate("#/list?category=digital").html;
  assert.equal((listDigital.match(/data-product-id="/g) || []).length, 2);
  results.push("PASS: 首页->列表页 ?category=digital 筛选正常");

  // Test 2: 普通商品 VIP 9 折精确格式化为 ¥269.10（无浮点尾差）
  const detailNormal = app.navigate("#/detail?productId=p101").html;
  assert.ok(detailNormal.includes("¥269.10"));
  results.push("PASS: 详情页 VIP 9 折格式化精确为 ¥269.10");

  // Test 3: 秒杀商品不叠加 VIP 9 折（保持 ¥199.00）
  const detailFlash = app.navigate("#/detail?productId=p102").html;
  assert.ok(detailFlash.includes("¥199.00"));
  results.push("PASS: 秒杀商品不叠加 VIP 折扣");

  // Test 4: AI 测加购时只断言了 `res.added === true`，根本没验顶部导航角标与 0 库存拦截！
  const addRes = app.clickAddToCart("p101");
  assert.equal(addRes.added, true);
  results.push("PASS: 详情页点击加入购物车返回成功");

  return results;
}
