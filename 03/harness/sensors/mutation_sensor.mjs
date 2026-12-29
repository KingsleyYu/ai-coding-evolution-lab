/**
 * 场景示例 4：前端变异测试传感器（Frontend Mutation Sensor）
 * 通过包装器注入 4 个典型前端细微回归 Bug（变异体），不污染业务源码，检验测试套件真伪。
 */
import { createVerifiedMallApp } from "../../src/pages/mall_verified_app.js";

function wrapWithMutant(baseFactory, mutantType) {
  return (opts = {}) => {
    const app = baseFactory(opts);
    return {
      ...app,
      navigate(hash) {
        const res = app.navigate(hash);
        if (mutantType === "NO_NATIVE_DISABLED") {
          return {
            ...res,
            html: res.html.replace('disabled aria-disabled="true"', ""),
          };
        }
        if (mutantType === "FLASH_VIP_LEAK" && hash.includes("p104")) {
          return {
            ...res,
            html: res.html.replace("¥399.00", "¥359.10"),
          };
        }
        if (mutantType === "STALE_HEADER_BADGE") {
          return {
            ...res,
            headerBadge: "购物车 (0)",
          };
        }
        if (mutantType === "UNESCAPED_QUERY") {
          return {
            ...res,
            html: res.html.replaceAll("&lt;", "<").replaceAll("&gt;", ">"),
          };
        }
        return res;
      },
    };
  };
}

const MUTANTS = [
  {
    name: "Mutant-1(删掉售罄按钮原生disabled只留置灰class)",
    factory: wrapWithMutant(createVerifiedMallApp, "NO_NATIVE_DISABLED"),
  },
  {
    name: "Mutant-2(秒杀商品误开启VIP九折)",
    factory: wrapWithMutant(createVerifiedMallApp, "FLASH_VIP_LEAK"),
  },
  {
    name: "Mutant-3(详情页加购后未刷新顶栏角标文案)",
    factory: wrapWithMutant(createVerifiedMallApp, "STALE_HEADER_BADGE"),
  },
  {
    name: "Mutant-4(搜索关键词未做HTML转义导致XSS风险)",
    factory: wrapWithMutant(createVerifiedMallApp, "UNESCAPED_QUERY"),
  },
];

export function evaluateFrontendMutationScore(testSuiteFn) {
  const killed = [];
  const survived = [];

  for (const m of MUTANTS) {
    try {
      testSuiteFn(m.factory);
      survived.push(m.name);
    } catch {
      killed.push(m.name);
    }
  }

  return {
    total: MUTANTS.length,
    killed,
    survived,
    scorePct: Number(((killed.length / MUTANTS.length) * 100).toFixed(1)),
  };
}
