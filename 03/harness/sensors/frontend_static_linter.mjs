/**
 * 场景示例 2：前端架构与安全静态扫描传感器（Static Frontend Linter Sensor）
 * 自动扫描页面层代码，100% 确定性阻断四类前端 AI 高频违规：
 * 1. 页面组件绕过 cartStore 直触 localStorage / sessionStorage / rawStorage
 * 2. 页面组件私自做浮点价格运算（`/ 100`、`* 0.9`、`.toFixed(`）
 * 3. 手拼已废弃路由参数 `?cat=` 或 `?id=`（强制走 Routes.toList / Routes.toDetail）
 * 4. 原地排序风险 `.sort(` 前未进行数组浅拷贝 `[...` 或 `.slice()`
 */
import fs from "node:fs";

const RULES = [
  {
    id: "NO-DIRECT-STORAGE-IN-PAGES",
    pattern: /\b(localStorage|sessionStorage|rawStorage)\b/,
    message: "架构分层违规：页面层严禁直接读写底层存储，必须通过共享 cartStore 操作以保证顶栏角标同步",
  },
  {
    id: "NO-FLOAT-PRICE-MATH-IN-UI",
    pattern: /(\/\s*100\b|\*\s*0\.9\b|\.toFixed\s*\()/,
    message: "金额精度违规：页面层严禁私自做浮点价格除法/折扣或 toFixed，必须调用 shared/contracts.js 的 formatPriceCents / calcDisplayPriceCents",
  },
  {
    id: "NO-LEGACY-ROUTE-PARAM",
    pattern: /#\/(list\?cat=|detail\?id=)/,
    message: "路由契约违规：检测到硬编码旧参数 `?cat=` 或 `?id=`，必须使用类型化 Routes.toList() / Routes.toDetail()",
  },
];

export function lintFrontendPageFile(filePath) {
  const lines = fs.readFileSync(filePath, "utf8").split("\n");
  const violations = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

    for (const rule of RULES) {
      if (rule.pattern.test(line)) {
        violations.push(`Line ${idx + 1} [${rule.id}]: ${rule.message}`);
      }
    }

    // 检查不安全的原地 .sort()（允许 [...arr].sort 或 .slice().sort）
    if (/\.sort\s*\(/.test(line) && !/(\[\.\.\.[^\]]+\]\.sort|\.slice\(\)\.sort)/.test(line)) {
      violations.push(
        `Line ${idx + 1} [NO-INPLACE-ARRAY-SORT]: 状态不可变违规：检测到直接在数组引用上调用 .sort()，必须使用 [...list].sort() 防止污染全局商品顺序`
      );
    }
  });

  return violations;
}
