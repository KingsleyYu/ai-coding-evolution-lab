# PC + 移动端 Web 灵活高效架构实践：从跨端分层、无头组件到 AI 落地基石

本文整理围绕大型电商 / 外卖类 Web 应用（兼具 PC 端与移动端 H5）的四个核心架构议题：
1. **怎样的 PC + 移动端 Web 研发架构才算「灵活、高效」？**
2. **业界在 PC 和移动端 Web 架构上有哪些成熟实践方案？**
3. **为什么说「好的架构是 AI 落地的基础」？好架构的评判标准是什么？**
4. **什么是无头组件（Headless UI）？与其他组件有何区别？（附 PC + H5 完整代码示例）**

---

## 一、怎样的 PC + 移动端 Web 架构才算「灵活、高效」？

核心结论：**业务逻辑只写一份，两端共用；每个页面按自身特点选最合适的渲染和发布方式；所有团队在同一套规范和工具链上协作。**

- **灵活**：需求变了、市场多了、端多了，改动范围被锁在局部，能够各自独立发布。
- **高效**：新页面与新功能上线快、代码复用率高，线上出问题能快速定位、一键回滚。

### 1. 核心分层：把「能共用的」和「必须分端的」彻底拆开

越往下越稳定、越通用；越往上越贴近具体设备、变化越快。**PC 和 H5 的差异应当只出现在最顶层的视图层**：

```text
┌──────────── 端视图层（PC / H5 各自的页面、布局与交互壳子）───────┐  ← 只有这一层分端
├──────────── 共享组件层（Design Token + 无头组件 Headless UI）────┤
├──────────── 业务逻辑层（下单、购物车、优惠计算等 hooks / store）─┤  ← 两端 100% 共用
├──────────── 数据层（API SDK、缓存策略、TypeScript 类型契约）─────┤
└──────────── BFF / Node 中间层（按端聚合接口、裁剪冗余字段）───────┘
```

| 架构维度 | 关键做法 | 解决什么痛点 |
| :--- | :--- | :--- |
| **两端拆分策略** | 简单页面用**响应式**（一套代码自适应）；交互差异大的核心链路用**共享逻辑 + 双端独立视图** | 避免「一套代码硬塞两端」写满 `if (isMobile)` 改到崩溃，也避免「两套代码把业务逻辑重复写两遍」 |
| **纯业务逻辑层** | 抽离无 UI 的逻辑层（Hooks / Store / 纯函数），价格、库存、优惠规则只写一份 | 彻底杜绝「同一订单 PC 算出来 98 元、H5 算出来 95 元」的双端不一致事故 |
| **组件体系** | Design Token（颜色、间距、字号）+ 无头组件 + Storybook | 品牌视觉一致，复杂交互逻辑只写一次，双端外观自由定制 |
| **按场景选渲染** | 强 SEO / 首屏敏感页（店铺页、落地页）用 SSR/SSG；强交互页（购物车、结算）用 CSR | 按页面特点选最合适的方式，不搞全站一刀切 |
| **BFF 中间层** | Node 层按端聚合请求、裁剪字段 | 移动端弱网下少发请求、少传无用数据，且无需后端微服务为每个端单独改接口 |

### 2. 支撑团队高效协作的工程底座

1. **Monorepo（`pnpm` + `Turborepo` / `Nx`）**：跨端组件库、共享业务包、PC 应用与 H5 应用同仓管理，共用 Lint、TypeScript 与构建缓存，改一处多处即时校验。
2. **标准脚手架与模板**：新建页面、接入新国家/地区市场时一条命令生成骨架，规范从第一行代码就内置。
3. **按需拆分与独立部署**：仅在多团队并行、业务边界清晰时才引入微前端 / Module Federation，不为拆而拆。
4. **配置化 / 低代码引擎**：运营活动页、营销会场交由配置渲染生成，无需研发每次手写代码发版。
5. **Feature Flag + 灰度 + A/B 测试**：代码先合入、功能按开关按地区/人群灰度放量，异常一键秒关。
6. **多市场 / 国际化配置层**：文案、币种、时区、合规规则统一抽离为配置层，支撑多地区快速复制上线。
7. **性能与质量门禁**：设定 Core Web Vitals 预算（如 `LCP < 2.5s`）、前端监控告警，以及 CI 单测 + E2E + 视觉回归门禁。

### 3. 如何量化衡量架构是否真的「灵活、高效」？

| 衡量指标 | 反映的架构能力 |
| :--- | :--- |
| **跨端代码复用率** | 业务逻辑层与数据层在 PC / H5 之间能共享多少比例 |
| **新页面 / 新市场上线周期** | 从接到需求到多端上线需要几天 |
| **独立发布能力** | 改一个局部业务模块，是否需要拉着全站一起构建发版 |
| **本地构建与 CI 流水线时长** | 研发提交代码后的反馈闭环够不够快 |
| **CWV 性能达标率与线上错误率** | 移动端弱网首屏体验与生产环境稳定性 |
| **新人 / AI 上手时间** | 目录约定、模板和自动化护栏是否清晰到位 |

---

## 二、业界在 PC 和移动端 Web 架构上有哪些主流方案？

成熟大厂（如 Amazon、Coupang、美团、淘宝、Airbnb、DoorDash）通常不会全站只用一种方案，而是从以下 **4 种主流模式**中按页面类型组合使用：

### 1. 四种主流架构模式对比

| 方案 | 核心做法 | 代表实践 | 优点 | 局限与适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **方案 1：一套代码纯响应式（RWD）** | 同一套组件靠 CSS 媒体查询 / Tailwind 断点伸缩排版 | Airbnb 部分浏览页、Shopify 独立站、官网/帮助中心 | 开发维护成本最低，单 URL 对 SEO 最友好 | 两端交互差异大时代码充满判断分支，且 H5 会被迫下载 PC 冗余代码。**适合：展示页、落地页、帮助中心** |
| **方案 2：底层逻辑共享 + 顶层视图分端** | Monorepo 内共享 API、Store、纯业务逻辑与无头组件，视图层分写 `PC` 与 `H5` | Amazon、淘宝/京东核心交易链路、Uber Eats / DoorDash Web | H5 包体积最小首屏极快；两端各自保持原生交互；核心算价下单逻辑零重复 | UI 壳子需写两份。**适合：首页、列表、详情、购物车、结算等核心交易链路** |
| **方案 3：App 跨端同构到 Web** | 以 React Native for Web / Taro / Flutter Web 将移动端代码编译到 H5 与 PC | X (Twitter) Web 版、国内美团/京东部分频道页 | 最大化复用 App / 小程序研发人力 | PC 端容易有「大号手机 App」违和感，桌面精细交互与 SEO 打磨成本高。**适合：App 绝对主导、Web 仅作补充入口** |
| **方案 4：配置化 / 服务端驱动 UI（SDUI）** | 服务端下发楼层 JSON，PC 和 H5 渲染器自动按各自栅格渲染（如 H5 一行 2 列、PC 一行 5 列） | Airbnb Ghost Platform、阿里/美团/京东大促会场系统 | 运营自助搭页面，搭一次两端同时生效，免研发发版 | 不适合强状态复杂交互。**适合：大促会场、领券活动页、动态推荐流** |

### 2. 前沿大厂标配的三项配套实践

1. **同域名边缘分发（取代老旧的 `www.` 重定向 `m.`）**：统一同一个 URL，在 CDN 边缘节点或 Next.js / Nuxt SSR 层识别设备直接返回 PC 或 H5 页面——少一次重定向耗时，且手机分享链接给电脑好友打开时自动展示桌面版。
2. **Headless UI（无头组件库）+ Design Token**：放弃「一套死样式组件硬兼容两端」，改为共享无样式的交互逻辑内核，PC 和 H5 各套一层皮肤。
3. **BFF 按端裁剪数据**：例如 PC 首屏展示 30 家店铺含招牌菜，H5 首屏只拉取 6 家店铺摘要，Node BFF 帮移动端合并请求、砍掉冗余字段，显著降低弱网耗时。

---

## 三、为什么说「好的架构是 AI 落地的基础」？

一句话核心逻辑：**AI 擅长在规则明确的格子里「填空」，不擅长在一团乱麻里「走钢丝」。架构的本质，就是提前把格子画好、把自动化质检点装好。**

### 1. 三个最痛的实战对比

1. **决定 AI「能不能看懂」（控制上下文，告别 Token 爆炸）**
   - **坏架构**：一个页面 3000 行代码，UI 渲染、接口拼接、折扣计算混在一处。让 AI 改个优惠逻辑，必须把大文件和十几个关联文件全塞进上下文，费钱且极易「改了 A 坏了 B」。
   - **好架构**：分层解耦。改优惠逻辑只需喂给 AI 独立的 `pricing` 纯逻辑模块（百余行）和接口类型定义，上下文极小，又快又准。
2. **决定 AI「会不会乱写」（把文档口头规矩变成硬工程轨道）**
   - **坏架构**：约定全写在十几份 Spec 文档里，文档越多 AI 越容易漏看，还会照抄老代码里的坏习惯。
   - **好架构**：**事前立规矩**。目录依赖边界、类型契约、Lint 架构规则全部工具化锁死（例如禁止视图层直接算金额、禁止跨层乱引）。AI 一越界立刻编译/Lint 报错，顺着报错就能自动修回正轨。
3. **决定人「敢不敢合入上线」（自动交出验证证据）**
   - **坏架构**：逻辑绑死在页面 DOM 上，无法独立跑测试；AI 1 分钟写完，同事要花 2 小时肉眼看代码、点页面排雷。
   - **好架构**：天然支持自动化流水线跑出**「三份验收证据」**（见 [`SUMMARY.md`](./SUMMARY.md)）：**测试用例运行结果 + 关键交互过程记录 + PC/H5 双端 UI 视觉比对稿**。

### 2. 面向「跨端 + AI 协作」的好架构 5 条评判标准

| 标准 | 具体形态 | 对人 + AI 协作的价值 |
| :--- | :--- | :--- |
| **1. 逻辑与视图彻底分离** | PC / H5 视图只管渲染；价格、库存、状态流转抽成无 UI 的纯逻辑层 | 两端零重复逻辑；纯逻辑无 DOM 依赖，AI 写单测和跑验证成本最低 |
| **2. 模块边界硬、颗粒度小** | 按业务域拆独立小包（商品、购物车、结算），模块间仅靠明确接口通信 | 改动爆炸半径被锁死在单目录内，AI 不会误伤隔壁模块 |
| **3. 规矩「工具化」而非「文档化」** | 用 TypeScript 类型、ESLint 依赖门禁、CI 检查替代长篇口头约定 | 违规直接红灯报错，不依赖人或 AI 的「自觉性」 |
| **4. 同一种事只有一种标准写法** | 请求、状态、异常处理、页面骨架均有统一模板，代码库风格高度一致 | AI 检索项目上下文时看到的全是标准范例，不会被历史烂代码带偏 |
| **5. 自带自动化验证闭环** | 组件可独立预览（如 Storybook），主链路内置测试桩与行为日志输出 | 代码改完自动产出「测试结果 + 交互轨迹 + 双端 UI 比对图」，大幅降低人工 Review 负担 |

---

## 四、无头组件（Headless UI）详解与跨端代码示例

### 1. 什么是无头组件？和其他组件有什么区别？

这里的「头（Head）」，指的就是组件露在外面给人看的**外观样式（CSS / 视觉皮囊）**。
- **传统全包组件**（如 Ant Design、Element Plus）= **「大脑（交互逻辑）+ 脸（固定样式）」焊死在一起**。
- **无头组件**（如 Radix UI、Headless UI、React Aria、TanStack Table）= **只有「大脑」，没有「脸」**——帮你把开关状态、禁用防呆、键盘导航、焦点管理、无障碍属性（ARIA）等脏活累活全写好，但**一行 CSS 都不带**，外观完全由你按各端设计稿自由决定。

| 组件类型 | 代表库 / 例子 | 含交互逻辑？ | 含固定样式？ | 适用场景与特点 |
| :--- | :--- | :--- | :--- | :--- |
| **传统全包组件** | Ant Design、Element、MUI | 有 | **有（焊死）** | **适合中后台**。开箱即用快；但做 C 端品牌定制或 PC+H5 跨端时魔改样式极痛苦 |
| **无头组件 (Headless)** | Radix UI、React Aria、TanStack Table | **有（极完善）** | **完全没有** | **最适合跨 PC+H5 的 C 端产品（电商/外卖）**。底层逻辑稳固统一，双端视觉 100% 自由 |
| **源码模板组件** | **shadcn/ui** | 有（底层基于 Radix） | 有默认薄皮，源码拷入项目可随意改 | 兼顾开箱即用与彻底白盒可控，极适合 AI 直接读写 Tailwind 样式而不破坏底层逻辑 |
| **纯业务展示组件** | 项目内的 `<PriceTag>`、`<ProductCard>` | 仅绑定具体业务字段 | 有 | 业务层自建，用于拼装具体业务页面 |

### 2. 代码示例：用一套无头组件同时驱动「PC 下拉框」与「H5 底部半屏抽屉」

以商城 / 点餐详情页的**「商品规格选择器（如选辣度/容量，含售罄防呆）」**为例：

#### 第一步：编写无头逻辑内核（`useSpecPicker.ts` —— 0 行样式、0 个 DOM 标签）
```tsx
import { useState, useEffect } from 'react';

export interface SpecOption {
  id: string;
  label: string;
  priceDelta: number; // 规格加价（整数分）
  soldOut?: boolean;  // 是否售罄
}

export function useSpecPicker(options: SpecOption[], defaultId?: string) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(defaultId ?? options[0]?.id);

  const selectedOption = options.find((o) => o.id === selectedId);

  // 核心交互与业务防呆规则：售罄项不可选、选中后自动收起
  const select = (option: SpecOption) => {
    if (option.soldOut) return;
    setSelectedId(option.id);
    setIsOpen(false);
  };

  // 键盘 Esc 关闭（桌面交互与无障碍规范）
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // 仅暴露状态、动作与标准无障碍属性，绝不绑定任何具体 UI 形态
  return {
    isOpen,
    selectedOption,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((v) => !v),
    getOptionProps: (opt: SpecOption) => ({
      role: 'option',
      'aria-selected': opt.id === selectedId,
      'aria-disabled': !!opt.soldOut,
      onClick: () => select(opt),
    }),
  };
}
```

#### 第二步：PC 端套上「桌面悬浮下拉菜单」皮肤（`SpecPicker.pc.tsx`）
```tsx
import { useSpecPicker, SpecOption } from './useSpecPicker';

export function SpecPickerPC({ options }: { options: SpecOption[] }) {
  const picker = useSpecPicker(options);

  return (
    <div className="relative inline-block w-56">
      <button onClick={picker.toggle} className="w-full border px-3 py-1.5 text-left rounded">
        规格：{picker.selectedOption?.label} ▾
      </button>

      {picker.isOpen && (
        <ul className="absolute top-full mt-1 w-full bg-white shadow-lg border rounded z-10">
          {options.map((opt) => (
            <li
              key={opt.id}
              {...picker.getOptionProps(opt)}
              className={`px-3 py-2 cursor-pointer hover:bg-gray-100 ${
                opt.soldOut ? 'text-gray-300 cursor-not-allowed' : ''
              }`}
            >
              {opt.label} {opt.soldOut && '(售罄)'}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

#### 第三步：移动端 H5 套上「底部弹出半屏抽屉」皮肤（`SpecPicker.mobile.tsx`）
```tsx
import { useSpecPicker, SpecOption } from './useSpecPicker';

export function SpecPickerMobile({ options }: { options: SpecOption[] }) {
  const picker = useSpecPicker(options);

  return (
    <>
      <button onClick={picker.open} className="w-full bg-orange-50 text-orange-600 py-3 rounded-xl">
        已选：{picker.selectedOption?.label}（点击更换）
      </button>

      {picker.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50" onClick={picker.close}>
          <div className="w-full bg-white rounded-t-2xl p-4" onClick={(e) => e.stopPropagation()}>
            <div className="font-bold text-lg mb-3">请选择规格</div>
            <div className="grid grid-cols-2 gap-3">
              {options.map((opt) => (
                <button
                  key={opt.id}
                  {...picker.getOptionProps(opt)}
                  className={`py-3 rounded-lg border ${
                    picker.selectedOption?.id === opt.id ? 'border-orange-500 bg-orange-50' : ''
                  } ${opt.soldOut ? 'opacity-40' : ''}`}
                >
                  {opt.label} {opt.soldOut ? '· 售罄' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```

> **工程收益总结**：后续当业务新增「自动跳过首个售罄规格」「切换规格自动联动计算加价」时，只需修改 `useSpecPicker.ts` 一处，并针对这个纯逻辑文件运行单元测试，PC 与 H5 双端即可同时安全生效。
