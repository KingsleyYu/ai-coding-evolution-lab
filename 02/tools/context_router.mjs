/**
 * Stage 02 渐进式上下文路由器（Progressive Frontend Context Router）
 * 根据单次前端需求描述，仅按需加载 AGENTS.md + shared/SPEC.md + 对应页面的 SPEC.md。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const STAGE02_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function estimateTokens(text) {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonCjk = text
    .replace(/[\u4e00-\u9fff]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.round(cjk * 0.7 + nonCjk * 1.3);
}

export function routeFrontendContext(requirement) {
  const index = JSON.parse(
    fs.readFileSync(path.join(STAGE02_DIR, "agents/spec-index.json"), "utf8")
  );
  const loadedFiles = [index.globalEntry, ...index.alwaysInclude];
  const skippedFiles = ["adr/ADR-001-frontend-history.md (历史演进归档默认跳过)"];

  for (const [, pageCfg] of Object.entries(index.pages)) {
    const matched = pageCfg.triggers.some((kw) =>
      requirement.toLowerCase().includes(kw.toLowerCase())
    );
    if (matched) {
      loadedFiles.push(pageCfg.specPath);
    } else {
      skippedFiles.push(`${pageCfg.specPath} (无关页面按需跳过)`);
    }
  }

  const combined = loadedFiles
    .map((rel) => fs.readFileSync(path.join(STAGE02_DIR, rel), "utf8"))
    .join("\n\n");

  return {
    requirement,
    loadedFiles,
    skippedFiles,
    tokens: estimateTokens(combined),
  };
}
