# DSH Tavern 前端统一架构与分波次重构实施方案（v1.0）

> **接手请先读[当前交接](HANDOFF.md)。** 此文保留最初的分波次方案。文中的待确认事项、分工和执行顺序仅记录当时的计划。

> **目标里程碑**：完成 `@dsh-tavern/ui` v0.2 独立重构，并在 `dsh-tavern` 完成 **Wave 0 → Wave 3**（全局 Overlay、全量设置体系、全量核心资源库与素材包工作台 UI 统一与旧前端拆除）。
> **核心铁律**：
> 1. **只统一 UI，不做 UX 改版**：所有迁移页面的功能入口、设置项清单、数据语义、RPC 调用与交互路径与重构前 **100% 保持一致**。
> 2. **后端零改动**：不修改任何后端服务、存储格式、HTTP/WS RPC、`dsh-tavern-remote` 协议、Agent/MVU/ST 兼容运行时。
> 3. **先砍历史皮肤包袱**：Wave 0 下线 `dsh-dream-skin` / `paper.css` 默认构建与加载，待前端统一后再基于纯语义 Token 重建新一代 Theme 系统。
> 4. **总指挥 + 并行编码舰队**：由总指挥负责架构边界锁定、契约冻结、DAG 派发与自动化验收；`gpt-6.1-terra` 编码舰队按严格互斥的文件边界并行实施。

---

## 0. 现状诊断与边界划分

### 0.1 现存前端“屎山”的四重根因

| 维度 | `dsh-tavern` 现状实测 | 根因 |
|---|---|---|
| **构建体系** | `tavern-plugin/src/client/` 共 **306 个文件 / 95,619 行纯 JS**，通过 `bin/build-tavern-client.mjs` 正则 `// @include` 文本拼接为 **7.7 MB** 单文件 `lib/client.js`，手写 `React.createElement`，无 TSX/TS 模块边界 | 全局共享一个大闭包，重构牵一发动全身，只能不断叠加新代码 |
| **内部 UI 割裂** | 主插件内并存 **6 套 UI 实现**：`dsh-tavern-*`（`tavern.css` 8,631 行）、`fork-inline-*` / `InlineField`（`theme.css` 7,755 行）、`ap-*` / `packUi`（`asset-pack-widgets.js`）、`dsh-card-*`（`card-organization.js`）、`dsh-ui-*`（`ui/primitives.js`）、直调宿主 `DshUi.*`；另有 `confirm-dialog.js` / `frame-sheet.js` 手动 `document.createElement` | 缺乏统一组件库与现代化 UI 开发入口 |
| **多端与网页分享负担** | 桌面端寄生 DSH + 5 个版本 `dsh-better-sidebar` patch；移动端靠 `dsh-web-mobile`（12 个 `MutationObserver` + 582 个 `!important`）+ `mobile-layout.js` 双重魔改 DOM；局域网/网页分享 `dsh-pocket` 自带手机 CSS 与酒馆 `[aria-modal]` 互殴；Android APK 在 WebView 外再套 Java 原生壳 | 业务组件本身不响应式，被迫在最外层靠全局 CSS 与 MutationObserver 硬掰；且网络转发工具越权注入样式 |
| **组件库旧设计风险** | `@dsh-tavern/ui` 现有 `host.mjs`（367 KB）通过 `createHostUI` 运行时代理宿主 `@deepseek-ai/dsh-client-ui-primitives` 并依赖 `@seekbuddy/dsh-ui@0.3.0`（镜像 DSH `0.3.0-rc.4`），而酒馆兼容范围是 **`0.2.0-rc.2 ~ 0.3.x`**（默认适配 `0.2.2-rc.5`）；且无降级调用 `:popover-open`、`showPopover()`、CSS Anchor Positioning | 既存在跨 DSH 版本白屏风险与 Safari/旧 WebView 兼容性雷区，又会在半年后 DSH 升级时陷入“高仿旧版 DSH”与 API 破坏两难 |

### 0.2 改造边界（引擎域 vs 豁免域）

* **引擎业务域（Wave 0–3 必须统一）**：
  * 全局弹窗、确认框、密码/更新弹窗、错误中心与通知；
  * 全局设置、本局设置、Mod 配置页、关于页；
  * 正则库、Skill 库、Guide 库、人设管理、世界书库与详情、人物卡库与详情、预设库/资源库、素材包工作台；
  * 提供给所有内置/外部插件复用的 `ctx.tavernUi.ui`。
* **豁免内容域（保持隔离，本阶段不改写）**：
  * 人物卡自定义 HTML / iframe 状态栏、`st-compat/` 运行时；
  * 仿真手机内部界面（`tavern-plugin/mods/phone/view/`）；
  * `dsh-tavern-stage` 视觉小说舞台主题演出区（维持 `isolation: isolate` 与只读 Token 桥接）；
  * DSH 宿主自有消息流与 Lexical 编辑器本体。

---

## 第一部分：`@dsh-tavern/ui` v0.2 组件库重构方案（`dsh-tavern-ui-dumi`）

### 1.1 核心架构定位：结构自研独立 + 视觉 Token 跟随宿主

1. **彻底移除 `@seekbuddy/dsh-ui` 运行时依赖与 `createHostUI` 宿主代理**：
   * `kit/package.json` 的 `dependencies` 清零（仅保留 `peerDependencies: react / react-dom >= 18.2 || 19`）。
   * 不再在运行时 `require('@deepseek-ai/dsh-client-ui-primitives')`；所有基础 UI 原语（Button / Input / Switch / Checkbox / Dialog / Sheet / Menu / Popover / Tooltip / Tabs / Segmented / Toast / Card / Spinner / Empty / Icon）全部由 `@dsh-tavern/ui` 自研拥有。
   * **防“高仿旧版 DSH”机制**：组件结构与交互完全自主可控；在 DSH 内通过一份 ~60 行的 `tokens/dsh-host.css` 将语义 Token 映射到宿主 `--dsw-*`。DSH 升级改色板/暗黑/圆角时，酒馆通过 CSS 变量自然跟随，绝不因宿主改 React Props 崩溃；未来切独立 Theme 或脱离 DSH 独立运行，仅替换 Token 表即可，零组件改动、零 `!important`。
2. **全浏览器 / WebView 兼容基线（Electron / Chrome / iOS Safari 16+ / Android WebView 95+）**：
   * **禁止裸调用** `:popover-open`、`showPopover()` / `hidePopover()`、CSS Anchor Positioning (`anchor()` / `@position-try`)。
   * 全部浮层（`Dialog` / `Sheet` / `Popover` / `Dropdown` / `Select` / `Combobox` / `ContextMenu` / `HelpTip` / `Tooltip` / `ColorPicker`）统一走 **React Portal（可配置容器）+ 自有 JS `useFloating` 视口防溢出定位 + 统一 `OverlayStack`**（管理嵌套 Esc 逐层关闭、外部点击、焦点陷阱与焦点归还、受控 `z-index` 阶梯）。
   * `Textarea` 的 `autoSize` 采用 `scrollHeight` JS 自适应实现，不再仅依赖 `field-sizing: content`。
3. **跨端自适应与 Container Queries (`@container`) 铁律**：
   * **容器宽度决定组件内部排布**：`SettingRow`、`Toolbar`、`FilterBar`、`MasterDetail`、`PanelHeader` 使用 `@container` 响应父容器宽度（同一组件开在桌面 360px 窄右侧栏、900px 宽弹窗、390px 手机全屏里无需任何页面级媒体查询即可自动适配）。
   * **视口宽度决定浮层形态**：`< 768px`（`phone` 档）时，`Dialog`、`Select`、`Dropdown`、`Popover`、`ContextMenu` 自动降级为带安全区（`var(--dsh-safe-bottom)`）的 **Bottom Sheet**。
   * **`(pointer: coarse)` 仅决定触控热区（44px）与悬停态开关**，绝不参与布局切换。

### 1.2 单一语义 Token 体系

组件源码（`kit/src/components/*.module.css`）**严禁出现任何 `--dsw-*` 或 `--ds-*`**，100% 只消费以下自有语义前缀：

* **视觉与表面**：`--dsh-ui-bg`、`--dsh-ui-surface`、`--dsh-ui-surface-raised`、`--dsh-ui-surface-sunken`、`--dsh-ui-surface-popover`、`--dsh-ui-hover`、`--dsh-ui-active`、`--dsh-ui-selected`、`--dsh-ui-scrim`
* **文字与边框**：`--dsh-ui-text`、`--dsh-ui-text-secondary`、`--dsh-ui-text-muted`、`--dsh-ui-border`、`--dsh-ui-border-strong`
* **状态与强调**：`--dsh-ui-accent`、`--dsh-ui-on-accent`、`--dsh-ui-accent-soft`、`--dsh-ui-focus-ring`、`--dsh-ui-success` / `success-soft`、`--dsh-ui-warn` / `warn-soft`、`--dsh-ui-error` / `error-soft`
* **排版与结构**：`--dsh-ui-font-sans`、`--dsh-ui-font-mono`、`--dsh-ui-fs-xs/sm/md/lg/xl`、`--dsh-ui-radius-xs/sm/md/lg/xl/pill`、`--dsh-ui-space-1..8`、`--dsh-ui-control-height-sm/md/lg`、`--dsh-ui-touch-target-min`
* **阴影与动效**：`--dsh-ui-shadow-sm/md/lg`、`--dsh-motion-dur-instant/fast/normal`、`--dsh-motion-ease-out`
* **层级与安全区**：`--dsh-z-base/sticky/drawer/dropdown/backdrop/modal/toast`、`--dsh-safe-top/right/bottom/left`

发布两份 CSS Token 文件：
* `@dsh-tavern/ui/tokens/standalone.css`（完整 Light / Dark 默认值，通过 `data-dsh-color-scheme="dark"` / `.dark` 切换）
* `@dsh-tavern/ui/tokens/dsh-host.css`（DSH 插件专用适配层，把 `--dsh-ui-*` 映射到 DSH 宿主 `--dsw-*` 并带安全兜底）

### 1.3 `@dsh-tavern/ui` v0.2 核心组件清单（减冗补缺）

| 分类 | 组件清单 | 变更类型 | 备注 |
|---|---|---|---|
| **基础底座与 Provider** | `TavernUIProvider`（locale / portalContainer / overlayRoot / toast / confirm / prompt）、`OverlayStack`、`useFloating`、`useViewport`、`useControllableState`、`useFieldControl`、`useListReorder` | 重构 + 新增 | 替换 `usePopoverSurface` 的裸 Popover API；内置命令式 `useConfirm()`、`usePrompt()`、`useToast()` |
| **基础控件** | `Button`、`IconButton`、`Input`、`SearchInput`、`Textarea`、`Switch`、`Checkbox`、`Slider`、`NumberInput`、`Badge`、`Spinner`、`Avatar`、`Progress`、`Meter`、`Skeleton`、`Text`、`Icon`（+ `registerIcons`） | 去上游依赖自研 + Token 纯化 | `Icon` 内置酒馆全量 ~70 个精简 SVG path，彻底替代酒馆 7 套图标表 |
| **选择与浮层** | `Dialog`（含 `sm/md/lg/full`）、`Sheet`（bottom/right/left 抽屉）、`ConfirmDialog`、`PromptDialog`、`Popover`、`Dropdown`、`Select`、`Combobox`、`ContextMenu`、`Tooltip`、`HelpTip`、`ChipInput`、`ColorPicker`、`InlineEdit`、`InlineAdd` | 自研核心 + 补齐缺口 | 全部接入 `OverlayStack` 与移动端自动 Bottom Sheet；`InlineEdit` 承接 `inline-field.js` 静默编辑 |
| **导航与反馈** | `Tabs`、`Segmented`、`Alert`、`FailureNotice`、`Toast`、`EmptyState`、`ErrorBoundary` | 自研统一 | 干掉酒馆 8 套 Tab 和 3 套通知 |
| **酒馆高频页面骨架** | `Stack`、`Inline`、`Grid`、`Divider`、`Card`、`Section`、`SettingRow`、`PanelHeader`、`SubpageHeader`、`Toolbar`、`FilterBar`、`ListItem`、`MasterDetail` | 增强 + 新增 | 全量 `@container` 容器查询驱动，一套代码适配窄侧栏 / 宽弹窗 / 手机全屏 |
| **从核心包移除** | `Calendar`、`DatePicker`、`DateRangePicker`、`TimePicker`、`DateField`、`TimeField`、`QrCode`、`Timeline`、`Pagination`、`Upload`、`Mark`、`DraggableImage`、`ZoomControls`、`UserMessageBubble`、`blocks`、`markdown` | 移除 | 不进核心包；核心打包体积目标 **`< 90 KB` minified / `< 25 KB` gzip** |

### 1.4 包导出与样式隔离规范

`kit/package.json` 导出精简为：
* `.` → 模块化 ESM（完整 tree-shakeable）
* `./style.css` → 全部组件 CSS Modules 聚合产物（带 `.dt-scope` 局部重置）
* `./tokens/standalone.css` → 独立运行 Token
* `./tokens/dsh-host.css` → DSH 宿主 Token 适配器
* `./layer-style.mjs` → 导出 `{ css, hostTokensCss, standaloneTokensCss, wrapLayer }`，供 `esbuild` 打包进酒馆客户端并按 `@layer` 注入

---

## 第二部分：`dsh-tavern` 引入与旧前端拆解方案（Wave 0 → Wave 3）

### 2.1 客户端现代化构建通道（零破坏并存）

在 `/Users/timel/code/js/dsh-tavern/tavern-plugin/` 内开辟现代前端目录 **`src/ui/`**：

```text
tavern-plugin/src/ui/
├── index.tsx                 # 导出给 main.js 的挂载注册表 & TavernUIProvider
├── bridge.tsx                # TavernClientBridge Context (rpc, signals, t, openTab, notify, confirm, toast)
├── host-rich.tsx             # 仅保留极少数宿主富渲染桥接（MarkdownText / JsonBlock / FileTypeIcon）
├── overlays/                 # Wave 1：全局确认、关于、密码、卡更新、错误中心、FrameSheet
├── settings/                 # Wave 2：全局设置、模型方案、本局设置、通用设置、Mod 配置
└── workbenches/              # Wave 3：正则/Skill/Guide/人设、世界书、人物卡、预设/资源、素材包
```

* **构建接入**：扩展 [bin/build-tavern-client.mjs](/Users/timel/code/js/dsh-tavern/bin/build-tavern-client.mjs)，新增一步 `esbuild` 编译 `tavern-plugin/src/ui/index.tsx`（`jsx: 'automatic'`、`bundle: true`、`format: 'cjs'`、`external: ['react', 'react-dom', 'react/jsx-runtime']`），输出并注入到 `client.js` 工厂闭包内作为 `tavernModernUi` 对象。
* **包依赖方式**：`dsh-tavern/package.json` 阶段性引用 `@dsh-tavern/ui`（本地 `file:../dsh-tavern-ui-dumi/kit` 或发布包版本），由 `esbuild` 直接打进 `tavern-plugin/lib/client.js`，不增加用户安装时外部 npm 依赖，CDN 单包增量 < 100 KB（远低于 20 MB 限制）。
* **样式层防火墙**（核心防污染）：
  修改 [tavern-plugin/src/client/stylesheet.js](/Users/timel/code/js/dsh-tavern/tavern-plugin/src/client/stylesheet.js)，层序升级为：
  ```css
  @layer dsh.host, dsh.legacy, dsh.tokens, dsh.base, dsh.primitives, dsh.shell, dsh.features, dsh.plugins, dsh.responsive;
  ```
  * 将尚未拆除的旧 `tavern.css` 与 `theme.css` 整体包入 `@layer dsh.legacy`（最低业务层）；
  * `@dsh-tavern/ui` 的 `tokens/dsh-host.css` 注入 `@layer dsh.tokens`，`style.css` 注入 `@layer dsh.primitives`；
  * **结果**：新组件样式天然优先级高于旧 1.6 万行遗留样式，绝不被未分层旧 CSS 压坏！
* **插件复用出口**：在 [features/plugin-extensions.js](/Users/timel/code/js/dsh-tavern/tavern-plugin/src/client/features/plugin-extensions.js) 中将 `@dsh-tavern/ui` 挂到 `ctx.tavernUi.ui`，并将旧 `ctx.tavernUi.components` 代理到新原语，保持对外插件 API 向后兼容。

### 2.2 移动端、网络分享（网页端访问）与 Android 减负策略

1. **网络分享（`dsh-pocket`）解耦**：更新 [patches/dsh-pocket@2.13.3.patch](/Users/timel/code/js/dsh-tavern/patches/dsh-pocket@2.13.3.patch)，在酒馆环境下禁用 `dsh-pocket` 注入的手机端覆盖样式（只保留其局域网/公网通道与扫码认证），彻底终止 `[aria-modal]` 抢占冲突。
2. **业务页面自适应下沉**：Wave 1–3 所有迁移进 `src/ui/` 的界面全部依靠 `@dsh-tavern/ui` 的 `@container` + Bottom Sheet，**禁止在 `tavern.css` 或 `dsh-web-mobile` 中新增任何针对业务页面的移动端样式**。
3. **`dsh-web-mobile` 严格收缩边界**：只负责 DSH 宿主外壳（左侧抽屉、会话列表、宿主输入框键盘避让）；随着 Wave 1–3 推进，同步清理 `mobile-layout.js` 中针对酒馆弹窗与面板的重复 DOM hack。
4. **中长期可独立演进性**：所有迁移后的 `src/ui/` 组件只依赖 `TavernClientBridge` 与 `@dsh-tavern/ui`，不直接读 DSH 混淆 DOM。未来如需彻底摆脱 `dsh-web-mobile` / `dsh-better-sidebar` / Android 三头蛇架构，可直接起一个轻量化独立 Web/Mobile Shell，**100% 原样复用全部已迁移业务页面**。

### 2.3 Wave 0 → Wave 3 精确迁移矩阵（只换 UI，不改 UX）

| 波次 | 目标页面 / 模块 | 原旧文件（`tavern-plugin/src/client/`） | 迁移后位置（`tavern-plugin/src/ui/`） | 同步拆除的旧资产 |
|---|---|---|---|---|
| **Wave 0** | 地基与减法 | `bin/build-tavern-client.mjs`、`stylesheet.js`、`dsh-dream-skin`、`patches/dsh-pocket@2.13.3.patch` | `src/ui/index.tsx`、`src/ui/bridge.tsx`、`src/ui/host-rich.tsx` | 下线 `dsh-dream-skin` / `paper.css` 默认加载（-2,179 行 / -363 `!important`）；旧 CSS 包入 `@layer dsh.legacy`；禁用 `dsh-pocket` 冲突样式 |
| **Wave 1** | 全局 Overlay 与通知收口 | `modules/confirm-dialog.js`、`modules/about-dialog.js`、`modules/card-password.js`、`modules/card-update-dialog.js`、`ui/error-center.js`、`ui/frame-sheet.js`、`ui/primitives.js` | `src/ui/overlays/{ConfirmHost,AboutDialog,CardPasswordDialog,CardUpdateDialog,ErrorCenter,FrameSheet}.tsx` | 替换 `document.createElement('dialog')`、统一 `overlayPush` 到 `OverlayStack`、`ui/primitives.js` 代理到 `@dsh-tavern/ui` |
| **Wave 2** | 全量设置体系收口 | `modules/global-settings.js`、`modules/conversation-settings.js`、`features/settings.js`、`features/decision-models.js`、`features/vertex-region.js`、`mod-config-ui.js` | `src/ui/settings/{GlobalSettings,ModelProfiles,ConversationSettings,TavernSettingsSection,DecisionModels,VertexRegion,ModConfigPanel}.tsx` | 干掉 5 套设置页样式；删除 `lib/client-assets/mod-config.css`；删除 `tavern.css` 设置页旧样式段 |
| **Wave 3A** | 中小型资源库（热身 + 统一范式） | `features/regex-library.js`、`features/skills.js`、`features/guide-library.js`、`features/player-personas.js`、`features/preset-hub.js`、`features/preset-library.js` | `src/ui/workbenches/{RegexLibrary,SkillsTab,GuideLibrary,PlayerPersonas,PresetHub}.tsx` | 统一为 `MasterDetail` + `Toolbar` + `SubpageHeader` 模板 |
| **Wave 3B** | 世界书 & 人物卡 & 资源库 | `features/worldbook-{library,detail,layout,switcher}.js`、`features/card-library.js`、`features/card-list.js`、`features/resources-library.js`、`features/transfer.js` | `src/ui/workbenches/{WorldbookWorkbench,CardLibrary,ResourcesLibrary,TransferModal}.tsx` | 退役 `card-organization.js`（`dsh-card-*`）及 `tavern.css` 对应数千行样式 |
| **Wave 3C** | 素材包工作台 + 大扫除 | `asset-pack-ui.js`、`asset-pack-widgets.js`、`asset-pack-{catalogue,cg,character,entry,figure,import,opening,setup,spine,style,voice}-ui.js` | `src/ui/workbenches/asset-pack/*.tsx` | 彻底退役 `packUi`（`ap-*`）与 `inline-field.js`（`fork-inline-*`）；清理 `tavern.css` & `theme.css` 70%+ 死样式并刷新棘轮基线 |

---

## 第三部分：总指挥调度与 `gpt-6.1-terra` 并行执行编排

### 3.1 调度原则（效率 × Token 成本 × 质量平衡）

1. **串行锁契约，并行干重活**：
   * 凡涉及「公共类型定义、核心 Provider/OverlayStack、构建管线、导出聚合文件 (`index.tsx`)」，先**串行落地并过单测**，防止并行 Worker 互相踩踏或接口漂移。
   * 契约锁定后，按**文件完全互斥**的原则，每批并发拉起 **3–5 个 `gpt-6.1-terra` Worker**（`providerInstanceId: "codex"` 或 `"codex_2sigma"`，`model: "gpt-6.1-terra"`）。
2. **`reasoningEffort` 分级省 Token 策略**：
   * **`high`（仅用于架构骨架与高复杂度模块）**：OverlayStack/Floating/Sheet 底层、Build Pipeline 改造、世界书/人物卡/素材包主框架。
   * **`medium`（主力档位，性价比最高）**：独立组件自研（Dialog/Select/Tabs/InlineEdit/MasterDetail）、Wave 1–3 各独立业务页 TSX 重写。
   * **`low`（简单机械迁移）**：纯 CSS Token 替换、Icon SVG 表整理、Dumi 文档页同步、死 CSS 清理。
3. **单 Worker 最小上下文包（控制 Token 消耗）**：
   * 每次派发给 `gpt-6.1-terra` 的 `task` 只给 4 样精确信息：① 要读的 1–3 个具体源文件；② 允许创建/修改的精确文件清单（禁止碰范围外文件）；③ 已锁定的组件/Bridge TS 接口签名 + **“不改 UX/设置项/RPC”铁律**；④ 完成后必须运行的验证命令。
4. **总指挥四道硬验收门禁（每批结束必跑，不通过不解锁下一批）**：
   * **Kit 仓库**：`npm run kit`（`tsc` + `esbuild`）+ `node tests/bundle-size.mjs` + Playwright 契约与视觉回归（`npm run test`）+ 静态审计（组件内零 `@seekbuddy/dsh-ui`、零 `--dsw-*`、零无降级 `:popover-open`）。
   * **Tavern 仓库**：`pnpm check:client`（构建 + `vm.Script` 语法检验）+ 相关单元测试 `node bin/test-tavern.mjs ...` + `tests/ui-architecture-guard.test.mjs` + 无头 Chromium 渲染零 `pageerror` 冒烟（桌面 `1280×800` + 手机 `390×844`）。
   * **人工逻辑核对**：总指挥抽检 diff，确认原页面所有设置项、按钮动作、RPC 方法名、i18n 键零遗漏、零擅自改 UX。

---

### 3.2 执行 DAG（串行门禁 × 并行批次全览）

```mermaid
flowchart TD
    S1["Stage A0 (串行 · 锁底座)<br/>Token 体系 + OverlayStack + useFloating + TavernUIProvider"]
    S1 --> A1["Batch A1 (4路并行 · Terra)<br/>基础控件 / 表单控件 / 浮层组件 / 骨架与Icon"]
    A1 --> A2["Batch A2 (3路并行 · Terra)<br/>剩余组件Token纯化 + 移除@seekbuddy依赖 + 构建/测试/文档更新"]
    A2 --> G1{"Gate 1 验收<br/>Kit 0外部依赖 + <90KB + 全测试绿"}

    G1 --> W0["Stage B / Wave 0 (串行 · 锁酒馆地基)<br/>TSX构建管线 + TavernClientBridge + @layer dsh.legacy + 砍paper + dsh-pocket补丁"]
    W0 --> G2{"Gate 2 验收<br/>client.js可构建 + 零pageerror + 新旧CSS隔离"}

    G2 --> W1["Batch C1 / Wave 1 (3路并行 · Terra)<br/>Confirm+CardPwd+Update / About+FrameSheet / ErrorCenter+Primitives桥接"]
    W1 --> G3{"Gate 3 验收<br/>全局弹窗/Esc栈/移动端Sheet回归全绿"}

    G3 --> W2["Batch C2 / Wave 2 (4路并行 · Terra)<br/>GlobalSettings+ModelProfiles / ConversationSettings / TavernSettings+Decision+Vertex / ModConfig"]
    W2 --> G4{"Gate 4 验收<br/>设置项100%等价 + 删除mod-config.css"}

    G4 --> W3A["Batch D1 / Wave 3A (4路并行 · Terra)<br/>RegexLibrary / Skills+Guide / PlayerPersonas / PresetHub+PresetLibrary"]
    W3A --> W3B["Batch D2 / Wave 3B (3路并行 · Terra)<br/>Worldbook全套 / CardLibrary+CardList / Resources+Transfer"]
    W3B --> W3C["Batch D3 / Wave 3C (4路并行 · Terra)<br/>AssetPack主壳+Catalogue+Import / Figure+Character+Style / Voice+Opening+CG / Entry+Setup+Spine"]
    W3C --> CLEAN["Stage D4 (串行 · 大扫除与基线刷新)<br/>删除 dsh-card / inline-field / packUi 旧文件 + 清理tavern.css/theme.css死样式 + 刷新棘轮基线"]
    CLEAN --> G5{"Gate 5 终验收<br/>Wave 0-3 全绿 + 桌面/手机实机冒烟"}
```

#### 各阶段并行任务拆解明细

##### Stage A：`@dsh-tavern/ui` v0.2 重构（`dsh-tavern-ui-dumi` 仓库）
* **A0（串行，1 个 `high` Worker 或总指挥直接定型）**：
  * 落地 `kit/src/tokens/{standalone.css, dsh-host.css}` 与 `kit/src/tokens.ts`；
  * 落地 `kit/src/overlay/OverlayStack.ts`、`Portal.tsx`、兼容降级版 `useFloating.ts`、`TavernUIProvider.tsx`（含 `useConfirm`/`usePrompt`/`useToast`）。
* **A1（4 路并行 `medium` Terra，文件完全互斥）**：
  * **Worker A1-1（基础原语）**：自研 `Button`/`IconButton`、`Input`/`SearchInput`/`Textarea`（含 JS `autoSize`）、`Switch`、`Checkbox`、`Badge`、`Spinner`、`Card`。
  * **Worker A1-2（浮层与弹窗）**：自研 `Dialog`、`Sheet`（响应式 Bottom/Side Sheet）、`Menu`/`Dropdown`、`Select`、`Tooltip`、`Toast`、`ConfirmDialog`/`PromptDialog`（全走 `OverlayStack` + `Portal`）。
  * **Worker A1-3（复合表单与导航）**：自研 `Tabs`、`Segmented`、`InlineEdit`、`EmptyState`；改造 `Popover`、`Combobox`、`ChipInput`、`ColorPicker`、`ContextMenu`、`HelpTip` 脱离 `@seekbuddy/dsh-ui` 与裸 `:popover-open`。
  * **Worker A1-4（页面骨架与图标）**：新增 `SubpageHeader`、`Toolbar`/`FilterBar`、`MasterDetail`（`@container` 驱动）；自研 70+ 内置 SVG `Icon` 注册表；纯化 `Section`、`SettingRow`、`PanelHeader`、`ListItem`、`Alert`、`FailureNotice`、`Field`、`Slider`、`NumberInput`、`Avatar`、`Progress`、`Skeleton`、`Text`、`Layout` 的 CSS Token。
* **A2（2 路并行 `medium`/`low` Terra + 总指挥收口）**：
  * **Worker A2-1**：重写 `kit/src/index.tsx`、`kit/build.mjs`、`kit/package.json`（彻底卸载 `@seekbuddy/dsh-ui`，新增 `./layer-style.mjs` 与两份 Token 导出，控制核心包 `< 90 KB`）。
  * **Worker A2-2**：更新 `demos/`、`docs/` 与 `tests/`（适配新 API，删除已移出核心包的冗余文档，新增 WebView 兼容 & `@container` & Bottom Sheet 契约测试）。

##### Stage B：Wave 0 酒馆地基打通（`dsh-tavern` 仓库）
* **B0（串行，1 个 `high` Terra + 总指挥验收）**：
  * 改造 `bin/build-tavern-client.mjs` 增加 `src/ui/index.tsx` TSX 编译通道；
  * 创建 `tavern-plugin/src/ui/{index.tsx, bridge.tsx, host-rich.tsx}`；
  * 修改 `stylesheet.js` 落地 `@layer dsh.legacy` 包裹旧样式 + 注入 `@dsh-tavern/ui` 样式与 `dsh-host.css`；
  * 下线 `dsh-dream-skin` / `paper.css` 默认加载；更新 `patches/dsh-pocket@2.13.3.patch` 关闭冲突手机 CSS；
  * 在 `plugin-extensions.js` 暴露 `ctx.tavernUi.ui`。

##### Stage C：Wave 1 & Wave 2（`dsh-tavern` 仓库）
* **C1 — Wave 1 全局 Overlay（3 路并行 `medium` Terra）**：
  * **Worker C1-1**：`ConfirmHost`（兼容替代 `askTavernConfirm`/`useTavernConfirm`）+ `CardPasswordDialog` + `CardUpdateDialog`。
  * **Worker C1-2**：`AboutDialog` + `FrameSheet`（保持 live iframe 不 reload 的定位契约）。
  * **Worker C1-3**：`ErrorCenter`（接入 `Toast` + 详情抽屉）+ `ui/primitives.js` 桥接到 `@dsh-tavern/ui`。
* **C2 — Wave 2 设置体系（4 路并行 `medium` Terra）**：
  * **Worker C2-1**：`GlobalSettings` + `ModelProfiles`（对应 `modules/global-settings.js`）。
  * **Worker C2-2**：`ConversationSettings`（对应 `modules/conversation-settings.js`）。
  * **Worker C2-3**：`TavernSettingsSection` + `DecisionModels` + `VertexRegion`（对应 `features/settings.js` 等）。
  * **Worker C2-4**：`ModConfigPanel`（对应 `mod-config-ui.js`，迁移后删除 `mod-config.css`）。

##### Stage D：Wave 3 核心资源库与素材包工作台（`dsh-tavern` 仓库）
* **D1 — Wave 3A 中小型库（4 路并行 `medium` Terra）**：
  * **Worker D1-1**：`RegexLibrary`（`features/regex-library.js`）
  * **Worker D1-2**：`SkillsTab` + `GuideLibrary`（`features/skills.js`、`guide-library.js`）
  * **Worker D1-3**：`PlayerPersonas`（`features/player-personas.js`）
  * **Worker D1-4**：`PresetHub` + `PresetLibrary`（`features/preset-hub.js`、`preset-library.js`）
* **D2 — Wave 3B 大型核心库（3 路并行 `high` Terra）**：
  * **Worker D2-1**：`WorldbookWorkbench`（`worldbook-{library,detail,layout,switcher}.js`）
  * **Worker D2-2**：`CardLibrary` + `CardList`（`card-library.js`、`card-list.js`）
  * **Worker D2-3**：`ResourcesLibrary` + `TransferModal`（`resources-library.js`、`transfer.js`）
* **D3 — Wave 3C 素材包工作台（4 路并行 `high`/`medium` Terra）**：
  * **Worker D3-1**：素材包主壳 + `Catalogue` + `Import`（`asset-pack-ui.js`、`asset-pack-catalogue-ui.js`、`asset-pack-import-ui.js`）
  * **Worker D3-2**：`Figure` + `Character` + `Style`（`asset-pack-{figure,character,style}-ui.js`）
  * **Worker D3-3**：`Voice` + `Opening` + `CG`（`asset-pack-{voice,opening,cg}-ui.js`）
  * **Worker D3-4**：`Entry` + `Setup` + `Spine`（`asset-pack-{entry,setup,spine}-ui.js`）
* **D4 — 统一拆除与死样式大扫除（串行 1 个 `medium` Terra + 总指挥验收）**：
  * 删除已无引用的 `card-organization.js`、`inline-field.js`、`asset-pack-widgets.js` 及旧版 `features/*.js`；
  * 清理 `tavern.css` 与 `theme.css` 中对应的 `dsh-card-*`、`fork-inline-*`、`ap-*`、旧设置/库样式段；
  * 更新 `config/ui-architecture-baseline.json` 与 `ui-runtime-baseline.json` 棘轮基线；全量回归验收。

---

## 执行前需确认的 2 个仓库环境细节

1. **Git 分支策略**：
   * `dsh-tavern-ui-dumi` 当前在 `main`（领先 `origin/main` 1 个提交）；
   * `/Users/timel/code/js/dsh-tavern` 当前在 `main` 且 **`behind origin/main 107 commits`**。
   * 建议：两个仓库均从最新代码切独立重构分支（如 `refactor/ui-v2` 和 `feat/unified-ui-wave3`），还是直接在当前本地 `main` 上推进？（在 `dsh-tavern` 动工前，是否需要先 `git pull` 同步到最新 `origin/main`？）
2. **模型 Provider 选择**：
   * `orchestrator_capabilities` 检测到两个可用 `gpt-6.1-terra` 通道：`codex` 和 `codex_2sigma`。默认优先用哪一个（例如 `codex` 为主，配额/并发紧张时辅以 `codex_2sigma`）？

确认这 2 点后，总指挥立刻启动 **Stage A0 → Batch A1**，开始正式施工！
