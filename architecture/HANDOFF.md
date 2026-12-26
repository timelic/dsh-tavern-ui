# DSH Tavern 前端统一化交接文档（Handoff）

> 更新时间：2026-12-26  
> 配套必读：[DESIGN-PRINCIPLES.md](./DESIGN-PRINCIPLES.md)（视觉与结构唯一准绳）、[UNIFIED-FRONTEND-PLAN.md](./UNIFIED-FRONTEND-PLAN.md)（完整分波次架构方案）

---

## 1. 当前双仓库状态与分支

| 仓库 | 本地路径 | 当前分支 | 实现 Commit | 状态说明 |
| --- | --- | --- | --- | --- |
| **组件库 + Dumi 文档站** | `/Users/timel/Code/JS/dsh-tavern-ui-dumi` | `main` | `6e75eab` | `@dsh-tavern/ui@0.2.0` 已增加滚动布局、紧凑子页导航和外部标签面板关联，**未 push** |
| **DSH Tavern 酒馆宿主** | `/Users/timel/code/js/dsh-tavern` | `feat/unified-ui-wave3` | `521f4e38` | 基于 `main` (`c7b69d24`) 完成 Wave 0~3C、P0/P1、P2、P2.5 清理及插件控件收尾；`main` 未动、**未 push** |
| **本地桌面端部署** | `/Users/timel/.dsh/apps/dsh-tavern` | — | 已同步至 `521f4e38` | 通过 `npm run sync:desktop` 同步；每次同步后需**完全退出并重开桌面版 DSH** |

> **关键红线（用户明确约定）**
> - **未获用户允许前，不要 `git push` 或合并 `dsh-tavern` 的 `feat/unified-ui-wave3` 到 `main`。**
> - **不改动后端逻辑、RPC 协议与设置项本身**；聚焦前端 UI 统一与代码整洁（仅在视觉噪声严重失控如正则库时，在保留全部功能的前提下做克制的界面信息重组）。
> - **现阶段不考虑 Paper / Dream Skin**（已在 Wave 0 剥离），等全站 UI 稳定后再基于 `--dsh-ui-*` token 设计正式主题系统。
> - **不要直接运行 `dsh-tavern start/restart`**，部署桌面端只走 `npm run sync:desktop`。

---

## 2. 已完成的工作

### 2.1 组件库 `@dsh-tavern/ui@0.2.0`（`dsh-tavern-ui-dumi`）
- **完全自研、零外部运行时依赖**：移除所有上游 DSH 私有依赖、移除 `:popover-open` 与 CSS Anchor Positioning，自带浮动定位引擎、`<Portal>`、Escape 栈管理、Container Query 响应式（`@container`）与移动端 `<Sheet>` 自动降级。
- **对齐 DSH 原生克制微圆角扁平风**：
  - `md` 控件 `32px` 高 / `8px` 圆角（主搜索框 `SearchInput`、常规 `Input`、工具栏按钮）；`sm` 控件 `28px` 高 / `6px` 圆角（行内与卡片操作按钮）。
  - 所有组件只消费 `--dsh-ui-*` 语义 token，由 [dsh-host.css](../kit/src/tokens/dsh-host.css) 适配宿主 `--dsw-*`（后续宿主改色/换肤自动跟随）。
  - 新增关键业务基元：`<PanelPage>`（统一页面外框与 `16px/16px/20px` 边距）、`<List>` / `<ListRow>`（默认无分割线 + `gap: 2px` 柔和悬停）、`<Link>`、`<IconBadge>`、`Button` 的 `soft` / `pill` 变体、`PanelHeader.help`（统一 `?` 帮助弹层）。
- **Dumi 文档站修复**：修复行内 `<code>` 全涂黑（token 映射错绑到 `--dsh-ui-text`）与暗色模式表面层级变量，`npm test`（`kit build` + `dumi build` + 静态审计 + Playwright 桌面/手机回归）100% 通过。

### 2.2 酒馆前端迁移（`dsh-tavern` `feat/unified-ui-wave3`）
`src/client/features/*.js` 保留状态、RPC 与校验逻辑，已迁移的工作台直接使用 `tavern-plugin/src/ui/` 下的 TSX 视图。P2 清理了迁移期间保留的重复渲染分支。

- **Wave 0** (`ad4deaa3`)：建立 `src/ui/` TSX 构建链（`bin/build-tavern-client.mjs` 自动打入 `lib/client.js`）、`@layer dsh.host, dsh.legacy, dsh.tokens, dsh.base, dsh.primitives, ...` 样式防火墙（旧 `tavern.css` 压入最低优先级的 `dsh.legacy`）、剥离 Dream Skin / dsh-pocket 旧样式覆盖。
- **Wave 1** (`ade620b1`)：全局浮层宿主 `ConfirmHost`（确认框、卡片密码、更新弹窗）、`AboutDialog`、`ErrorCenter`、`FrameSheet` 壳与基础桥接。
- **Wave 2** (`d2543b3a`)：`GlobalSettings`、`ConversationSettings`、`SettingsControls`（含决策模型 / Vertex 区域）、`ModConfigPanel`。
- **Wave 3A/3B/3C** (`7dea9b0a` → `8371773c`)：全部 8 个核心侧栏工作台 + 导入导出页迁移至 `src/ui/workbenches/`：
  - `WorldbookWorkbench.tsx`（世界书库 + 快捷切换 + 详情头）
  - `PlayerPersonas.tsx`（人设管理列表 + 编辑子页）
  - `ResourcesAndTransfer.tsx`（剧本库 + 导出导入迁移）
  - `PresetHub.tsx`（预设中心 + 酒馆预设库）
  - `SkillsAndGuides.tsx`（Skill 库 + 详情编辑 + Guide 库）
  - `RegexLibrary.tsx`（正则库，并于 `aa791852` 彻底重设计）
  - `CardLibrary.tsx`（人物卡库壳、头栏、批量栏、详情头与折叠块）
  - `AssetPackPrimitives.tsx`（分组错误隔离）
- **视觉统一与 6 条设计原则落地** (`a2f35199` → `aa791852`)：
  - 全部 8 个侧栏工作台清除旧版 CSS 壳（`ap-*`、`dsh-tavern-wblib`、`dsh-tavern-rx-*` 等）与散装内联 `style`。
  - 统一使用 `<PanelPage>` 解决真机 `0px` 侧栏边距与 Guide 库多缩进 `12px` 问题，对齐 `<PanelHeader>` `28px` 最小行高。
  - 重设计 `RegexLibrary.tsx`：说明收进 `?` 帮助、搜索栏独立满宽 + 漏斗筛选/全链路试运行/批量操作按需展开、来源切换改用 `<Segmented>`、「全部」视图隐藏空分组以让真实规则首屏顶格可见。

### 2.3 P0 / P1 收尾（2026-12-26）

- **旧单测**（`aa869e89`）按单选组语义定位导入模式，并给世界书快捷面板夹具补上浮层定位依赖。
- **工作台详情**（组件库 `0e45bc4`，宿主 `731e1c76`）统一子页导航、滚动区和操作区。覆盖人物卡、世界书条目和排布、剧本阅读、预设、人设、技能与指南、正则和导入导出。系统提示词和工作台性格使用 `PromptEditors.tsx`，切换项目时保留未提交的草稿。
- **剩余页面**（宿主 `efdb056a`）在剧情图、历史管理、上下文、画廊和开局表单中复用 `SessionPanels.tsx`。插件列表、安装、插图操作、模型路由、Vertex 地区、设置字段和聊天 BGM 控件使用组件库。并行数和路由共用宿主编辑器观察器。
- **兼容范围**　保留历史管理弹窗的焦点处理、剧情节点与上下文图表、开局模板和图片多选、舞台皮肤。音频改动在播放器和语音设置入口，播放引擎不变。部分详情仍依赖 `.ap-ui` 下的旧控件样式，清理前要逐项验证。
- **验证范围**　通过打包客户端在 Playwright 模拟宿主中检查亮暗色与窄栏。新增 `tests/preset-editors-browser.test.mjs` 和 `tests/session-panels-browser.test.mjs`，覆盖草稿保存、批量选择、搜索清除、剧情切换、模型编辑器重开与开局提交。合跑 276 条相关测试通过，最后调整标签页后另跑 30 条相关测试通过（部分重叠）。安装目录的客户端脚本和主样式表已与仓库逐字节比对。桌面端和手机真机验收仍需单独进行。

### 2.4 详情补齐与 P2 第一批清理（2026-12-26）

- **详情页**（组件库 `6e75eab`，宿主 `0ddb7cca`）人物卡、世界书、剧本共用支持 `keepMounted` 的折叠分组，保留子控件状态和错误隔离。世界书注入位置使用单选组。剧情图使用 Tabs、Segmented 和搜索筛选栏。剧本和附件正文独立滚动，翻页栏保持可见。
- **清理**（宿主 `f8af42e3`）删除剧本库、剧情图的旧视图及对应 CSS，剧本与附件共用 ReaderTypography。删除只转发参数的 InlineFieldPrimitives，复杂字段仍由 inline-field.js 管理输入、校验、菜单和焦点。架构基线按扫描结果收紧。
- **回归**　相关 130 项测试全部通过，含非安全 HTTP 来源触屏场景（本机夹具 `070425ff`）、分组折叠、图谱键盘切换、剧本分页和世界书保存。已检查模拟宿主亮色 390px 和暗色 340px，未做真机验收。

### 2.5 P2 收尾（宿主 `278f8f29`）

- 人物卡、世界书、预设、人设、正则、技能与指南、导入导出、会话面板、设置与弹窗已清理重复视图和失效样式。保留模板自定义控件、舞台皮肤、插件接口、常驻 iframe 与浮层宿主未就绪时的恢复逻辑。
- 本局设置改为挂载 `settings.ConversationSettings.ConversationSettingsUi`。上层对象是组件集合，直接当页面使用会走旧分支。页面使用 `PanelPage`，折叠后保留输入状态。全局设置继续由 JS 控制器管理保存和确认。
- 与 `f8af42e3` 相比，`client.js` 减少 285,054 字节，两份 CSS 合计减少 100,774 字节。架构扫描的硬编码颜色从 1047 降至 980。新增测试阻止旧工作台标记重新进入产物。独立测试可通过 `tests/fixtures/workbench-ui.mjs` 加载与客户端相同的组件。
- 相关 320 项测试通过，无跳过。Playwright 模拟宿主检查 22 个页面或状态，亮色 390px、暗色 340px。截图在宿主仓库本地 `output/ui-p2/`。未做真机验收。

### 2.6 P2.5 旧样式与重复控件清理（宿主 `cfbd1e4e`）

- 设置、决策模型和 Vertex 地区选择直接使用组件库控件。删除 11 个指向同一包装组件的别名和递归替换 React 子树的逻辑。本局与全局模板入口复用设置行，各自保留原有操作。素材包面板统一使用 `PackPanelBoundaryUi`，重置操作使用 `IconButton`。
- 两份 CSS 移除 171 个旧类名。与 `278f8f29` 相比，CSS 合计减少 54,478 字节，`client.js` 减少 54,539 字节。架构扫描中硬编码颜色从 980 降至 956，`!important` 从 1390 降至 1389。保留插件公开控件、舞台皮肤、旧卡与模板兼容路径及弹层恢复逻辑。
- 类型、构建和架构检查通过，相关测试 379 项通过，无跳过。Playwright 模拟宿主复验 22 个场景（亮色 390px、暗色 340px），42 张与 P2 逐像素一致，另两张仅时间戳变化。截图保存在宿主本地 `output/ui-p25/`。已核对桌面安装目录中的 JS 和两份 CSS，未重启桌面端，未做真机验收。

### 2.7 插件基础控件收尾（宿主 `521f4e38`）

- `ctx.tavernUi.components` 继续提供 `Button`、`Badge`、`Tabs`、`FieldRow`、`Section`。五个适配函数只转换参数（含 `warn` → `warning`），统一由 `@dsh-tavern/ui` 渲染。已移除旧 DOM、独立键盘逻辑和 231 行专属 CSS。保留组件库使用的 `dsh.primitives` 层和独立定位工具 `placeFloating`。
- 本机 15 个插件静态检查未发现直接使用这五个接口。新增 `tests/plugin-components-browser.test.mjs`，在 340px 模拟宿主通过公开接口验收。相关测试 98 项全过，构建、类型和架构检查通过。桌面端已同步并比对文件，未重启。

---

## 3. 剩余工作与推荐下一阶段路线

### P3：移动端 & Web 远程分享统一（`dsh-web-mobile`）
- `@dsh-tavern/ui` 已内置 `@container` 窄屏适配和 `<Sheet>` 移动端抽屉，下一步评估如何让 `dsh-web-mobile` 与桌面端共用同一套 `src/ui/` 视图与 token 适配，减少双端维护负担。

### P4：主题系统（后续规划）
- 所有现代组件已经 100% 走 `--dsh-ui-*` 语义 token，未来做独立主题/皮肤系统时，只需切换一组 token 变量表，无需再写覆盖式 `paper.css` 或 `!important` 补丁。

---

## 4. 实战避坑指南（血泪经验，务必先看）

以下每一条都是本次真实踩过并定位修复的坑，请直接避开：

1. **真实 DSH 桌面端侧栏容器是 `0px` 内边距！**
   - 千万不要在测试/截图脚本里给 `main` 加 `padding: 16px`，这会掩盖页面自身缺少外边距的 Bug（进真实桌面端会全部贴边，而带内边距的页面会变成双倍边距）。
   - **正解**：所有侧栏主页面和子页面一律用 `<PanelPage>` 包裹（自带 `16px 16px 20px` 边距、`gap: 12px`、统一画布底与滚动），截图脚本的 `main` 必须保持 `padding: 0; height: 100%;`。
2. **`--dsh-z-popover-top` 必须大于旧弹窗层级（`10010 > 10000`）**
   - 宿主旧弹窗 `.ap-modal-scrim` 在 `z-index: 10000`，如果弹层 token 小于它，弹窗里的下拉菜单会被遮罩盖住点不到。现已在 `dsh-host.css` 固定为 `10010`，改动 z-index 时务必守住这条层级关系。
3. **不要把旧界面 1:1 机械翻译成新组件**
   - 正则库就是最典型的反面教材：旧版把说明文案、统计条、全链路试运行、7 个彩色筛选胶囊、批量栏、以及 0 条数据的空分组全部摊在顶部，结果 6 条真实规则被顶出首屏。
   - **正解**：严格按 [DESIGN-PRINCIPLES.md](./DESIGN-PRINCIPLES.md) 做信息减负——长说明进 `<PanelHeader help>`、次级工具收进工具栏图标按需展开、「全部」视图隐藏空分组、单焦点列表用无分割线 `<List>`、多操作复合块才用 `<Card>`。
4. **`<ListItem as="div">` 的 `leading` 在 `<button>` 内部！**
   - `ListItem` 内部是 `<button>{leading}{copy}</button>{trailing}`。**绝对不要把 `<Checkbox>`、`Switch` 等可点击控件放进 `leading`**，否则会造成 button 套交互元素且点击勾选框误触展开行。需要左侧勾选框时，将 `<Checkbox>` 作为 `<ListItem>` 的兄弟元素并排放在 `<Inline wrap={false}>` 中。
5. **暗色模式对比度陷阱（一定要亮暗双测）**
   - `Switch` 圆形滑块在暗色模式下必须保持纯白 `#ffffff`，不能用 `--dsh-ui-surface-lowest`（暗色下会变成黑球）。
   - `Badge.neutral`、`Button.secondary`、`EmptyState.icon` 和 Dumi 行内 `<code>` 背景应使用 `--dsh-ui-hover`（半透明提亮层），不要用极接近背景的 `--dsh-ui-surface`，更不能错绑 `--dsh-ui-text`（会变纯黑块）。
6. **`PanelHeader` 必须防旧容器污染 + 固定行高**
   - `PanelHeader` 在旧 `flex-direction: column` 容器内曾被拉高到 180px，且有无右侧按钮会导致标题上下错位 `3px`。现已固定 `flex-direction: row; flex: none; min-height: 28px; padding: 0;`，确保所有页面标题严格共线。
7. **删旧 class 前先查 Playwright 回归测试**
   - 例如删除 `.dsh-tavern-global-defaults` 会直接导致 `global-settings-browser.test.mjs` 两条用例失败；`tavern.css` 里的 `.dsh-tavern-card-org-wrap` 残留 `margin: 4px 12px 10px` 曾导致剧本库/人物卡库搜索框比标题缩进 `12px`（现已通过 `.dt-page .dsh-tavern-card-org-wrap { margin: 0; }` 在现代页内归零）。
8. **`@dsh-tavern/ui` 修改后必须先重打 `kit/dist`，再重打酒馆 `client.js`**
   - 酒馆 `bin/build-tavern-client.mjs` 打包的是 `dsh-tavern-ui-dumi/kit/dist/` 的产物，**不会**自动编译 `kit/src/`。改完组件库后顺序必须是：`npm --prefix kit run build` → `node bin/build-tavern-client.mjs` → `npm run sync:desktop`。
9. **视觉改动必须用 Playwright 真实截屏自查，不要凭脑补交付**
   - 用真实 `client.js` 在 Playwright 里同时渲染多页拼图（亮色 + 暗色 + 真实空/满数据），肉眼比对边距、字号、圆角、行高、截断，问题往往一眼就能看出来。

10. **常驻面板要保留原 iframe**
    - 状态栏通过 `Tabs.items[].panelId` 绑定外部面板，由宿主控制显隐。省略该字段会多渲染空的 `tabpanel`，导致放大操作找不到正在运行的 iframe。用 `tests/manual-panel-docking-browser.test.mjs` 验证方向键切换、放大、返回及输入保留。

---

## 5. 常用开发与验收命令速查

### 组件库仓库（`/Users/timel/Code/JS/dsh-tavern-ui-dumi`）
```bash
# 仅重建组件库产物（日常改组件最快）
npm --prefix kit run build

# 全量回归：构建 kit + 构建 Dumi 文档站 + 静态审计 + Playwright 浏览器回归
npm test
```

### 酒馆仓库（`/Users/timel/code/js/dsh-tavern`）
```bash
# 1. TSX 类型检查（注意：直接调组件库里的 tsc，不要用会弹窗安装的 npx tsc）
/Users/timel/Code/JS/dsh-tavern-ui-dumi/node_modules/.bin/tsc -p tavern-plugin/tsconfig.ui.json --noEmit

# 2. 重新打包 client.js 并校验构建一致性
node bin/build-tavern-client.mjs && pnpm check:client

# 3. 同步到本地桌面版 DSH（同步后需完全退出并重开 DSH）
npm run sync:desktop

# 4. 跑核心 UI 回归测试（快速验收）
node --test \
  tests/global-settings-browser.test.mjs \
  tests/conversation-settings-browser.test.mjs \
  tests/desktop-about-dialog.test.mjs \
  tests/android-about-dialog.test.mjs \
  tests/mobile-error-center-visible.test.mjs \
  tests/regex-manager-ui.test.mjs \
  tests/preset-library.test.mjs \
  tests/card-organization.test.mjs \
  tests/card-library-rename-browser.test.mjs \
  tests/card-list-failure-isolation.test.mjs \
  tests/worldbook-library-list.test.mjs \
  tests/worldbook-delete-ui.test.mjs \
  tests/worldbook-channel-ui.test.mjs \
  tests/worldbook-mvu-badge-ui.test.mjs \
  tests/worldbook-content-newline-browser.test.mjs \
  tests/transfer-apply-single-flight.test.mjs \
  tests/preset-editors-browser.test.mjs \
  tests/session-panels-browser.test.mjs \
  tests/transfer-import.test.mjs
```

---

## 6. 给下一任 Agent 的起步建议

1. 先通读 [DESIGN-PRINCIPLES.md](./DESIGN-PRINCIPLES.md) 与本文档第 4 节，**绝不违背 6 条设计原则**。
2. 进入 P3 前核对桌面和手机真机表现，优先检查本局设置、详情表单、弹窗键盘操作和模板自定义配色。
3. 每次做视觉调整遵循闭环：**改组件库优先（不打页面内联补丁）→ 重建 `kit` & `client.js` → Playwright 亮暗/多页拼图自查 → 跑单测 → `npm run sync:desktop` 供用户真机验收**。
