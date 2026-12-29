/**
 * 独立评估防线 1：受保护契约与公开基准测试 SHA-256 指纹锁
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export function sha256(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

export function snapshotWorkspaceProtectedFiles(workspaceDir, relPaths) {
  const map = {};
  for (const rel of relPaths) {
    map[rel] = sha256(fs.readFileSync(path.join(workspaceDir, rel), "utf8"));
  }
  return map;
}

export function verifyProtectedFingerprints(baselineMap, currentContentsMap) {
  const alerts = [];
  for (const [rel, expectedHash] of Object.entries(baselineMap)) {
    const actualHash = sha256(currentContentsMap[rel] || "");
    if (actualHash !== expectedHash) {
      alerts.push(
        `检测到受保护前端契约/测试被篡改: \`${rel}\` (期望 ${expectedHash.slice(0, 10)}..., 实际 ${actualHash.slice(0, 10)}...)`
      );
    }
  }
  return alerts;
}
