# DSH Tavern 前端统一化交接文档（Handoff）

## 当前接手入口（2026-12-30）

酒馆已推进到 `33d0bd14`，修复移动抽屉滑回、长按标签遮挡与历史阅读跳位。双窗口、连续游玩和触摸输入的测试数据见[性能验收记录](./PERFORMANCE.md)，138 项相关回归通过，已同步本机桌面。

此前 `32e1478b` 在隔离存档中复测了全局设置内层滚动与右栏切标签，65 项通过，5 个运行时文件已同步核对。上一轮 `b22b6b8d` 修复抽屉回弹中再次拖动、会话预览跳位与异步设置恢复，相关 91 项通过，已同步并核对 4 个运行时文件。先读[交互与性能验收记录](./PERFORMANCE.md)，其中列出了移动端、网页端各项交互的复测方法、基线数据和真机验证范围。新增 `ce1809f5` 处理抽屉阻尼、按钮、标签与弹层，`23e735bf` 处理视口变化、流式追加、阅读及设置返回。合并回归 380 项全部通过，本机桌面安装的 29 个运行时改动文件已逐字节核对。

组件库 `main` 为 `350486d`，酒馆 `feat/unified-ui` 自 `3d94aa19` 使用 `@dsh-tavern/ui@0.2.11`。酒馆的移动端和网页端共用宿主客户端，旧文档中单独维护移动壳的步骤已过时。性能修改集中在酒馆，组件库无须发版。

- `632064b7` 优化长对话楼层定位、流式历史行复用、输入与跳转中断。检查 `tests/jump-latest.test.mjs` 和 `tests/story-transcript-list.test.mjs` 中的查询与元素创建计数。
- `a6ba726b` 优化两侧栏。左栏按组分页，仅最后一组到达底部时自动追加，其余分组保留「加载更多」。支持 React Activity 的宿主收起时保留目录，旧宿主沿用卸载行为。右栏的原生竖滚、标签横滚和右滑收起由各自的滚动容器协调。
- `7ed3cb89` 支持手机左栏向左滑回、右栏向右滑回，快速反向滑动可取消。目录在中文输入法组字完成后再筛选，清空搜索时恢复浏览位置。复测时也要覆盖在结果中途收起再打开、慢会话尚未就绪就改选另一条。
- 在酒馆运行 `npm run build:client`、`npm run check:ui`、`npm run check:client`。用 `TAVERN_BROWSER_TESTS=1 node bin/test-tavern.mjs tests/{sidebar-history-window,sidebar-archive-browser,mobile-drawer-bleed,phone-right-panel-guard-browser,control-switch-motion}.test.mjs` 复测两侧栏。触摸测试使用 Chromium 输入事件，单独派发 PointerEvent 无法覆盖浏览器接管滚动的情况。
- 本机桌面安装通过 `npm run sync:desktop` 同步。完全退出再重开桌面版才会加载新客户端。仍需在实体手机和桌面实窗验收长局、软键盘及高刷新率下的帧稳定性。

## 交接快照（2026-12-28）

组件库和酒馆已同步到 `@dsh-tavern/ui@0.2.6`。先读[收尾清单](./FRONTEND-CLEANUP.md)了解各批本地提交和待验收行为，再按[旧样式复查表](./CSS-REVIEW.md)核对动态类名和外部使用方。[对话流方案](./CHAT-FLOW-UNIFICATION-PLAN.md)中涉及菜单、正文操作、插件、移动分叉和长局挂载的部分已落地。以下版本、安装和验收结论仅对应各自快照。

## P4 / P5 交接快照（2026-12-27）

P4 三套内置主题和 P5 体验优化已在酒馆分支 `feat/unified-ui-wave3` 本地提交。完整结果和待验收项见[路线图](./ROADMAP.md)。组件库继续使用 `@dsh-tavern/ui@0.2.1`，酒馆通过仓内 `vendor/dsh-tavern-ui-0.2.1.tgz` 构建，无需同级组件库。

- **修改外观**时先看酒馆 `tavern-plugin/src/ui/settings/Appearance.tsx` 和 `theme-presets.ts`。组件库维护语义变量和原语，酒馆负责主题预设、入口与本地偏好。
- **复测**时从[路线图第三节](./ROADMAP.md)的三主题矩阵开始。桌面安装目录已同步，运行中的旧窗口尚未重开。Android 已用模拟器和固定回复模型验证。
- **下一步**是发布前验收，重点是桌面重开后的实窗、实体 Android、真实模型和长期运行。主线合并与推送尚未执行。

---

## 历史记录 · Wave A–F

以下保留当时的分支、数字与决策依据。当前任务以文首和路线图为准。

**2026-12-27 · 本阶段侧栏/设置/状态页/插件工作台统一化与 Wave A–F 收口已完成，准备进入下一阶段。** 组件库已升级为 DSH 0.3.0 单色极简体系；酒馆侧栏工作台、设置页、酒馆状态、改卡记忆、游玩交互表单、素材包公共原语及 5 个内置插件前端均已对齐并同步至本地桌面端。中间对话流与输入框 Dock 明确划归下一阶段独立专项，避免与 `tavern.css` 混用冲突。

先核对第 1 节的分支，完整阅读[设计原则](./DESIGN-PRINCIPLES.md)与[视图层重写手册](./UI-REWRITE-PLAYBOOK.md)，再按第 2.15 节和第 3 节接手。第 5 节有构建、测试和部署核对命令。[原始分波次方案](./UNIFIED-FRONTEND-PLAN.md)和[接入前调研](./tavern/README.md)仅供追溯。

---

## 1. 当前双仓库状态与分支

| 仓库 | 本地路径 | 当前分支 | 实现基线 | 状态说明 |
| --- | --- | --- | --- | --- |
| **组件库 + Dumi 文档站** | `/Users/timel/Code/JS/dsh-tavern-ui` | `main` | `a0870f3` | `@dsh-tavern/ui@0.2.0` 已对齐 DSH 0.3.0 单色极简风并修复全部 56 页巡检问题，**未 push** |
| **DSH Tavern 酒馆宿主** | `/Users/timel/Code/JS/dsh-tavern` | `feat/unified-ui-wave3` | `2da5bc82` | 基于 `main` (`c7b69d24`) 完成 Wave 0~3C、P0~P2.5、5 个内置插件及手册 Wave A–F 视图收口；`main` 未动、**未 push** |
| **本地桌面端部署** | `/Users/timel/.dsh/apps/dsh-tavern` | — | 已同步至 `2da5bc82` | 通过 `npm run sync:desktop` 同步并逐字节核对；每次同步后需**完全退出并重开桌面版 DSH** |

本机还需核对 `~/.dsh/profile-data/tavern/data/plugins/` 中的插件前端。两处目录的用途和核对方法见第 5.3 节。

**先核对本地分支。** 组件库表中记录最后一次组件实现，后续还有文档提交。酒馆的统一化代码在本地功能分支。交接时本地 `origin/main` 指向 `e32c008c`，本轮提交前功能分支独有 27 个提交，对方独有 107 个提交，涉及移动端代码。这里使用已有远端跟踪引用，未联网刷新。接手时先看差异，保留两边的改动，勿直接切到主线覆盖工作。

```bash
cd /Users/timel/Code/JS/dsh-tavern-ui
git status -sb
git log -1 --oneline
cd ../dsh-tavern
git status -sb
git log -1 --oneline
git rev-list --left-right --count HEAD...origin/main
git diff --stat HEAD...origin/main -- tavern-plugin/packages/dsh-web-mobile/src/client
```

> **关键红线（用户明确约定）**
> - **未获用户允许前，不要 `git push` 或合并 `dsh-tavern` 的 `feat/unified-ui-wave3` 到 `main`。**
> - **不改动后端逻辑、RPC 协议与设置项本身**；聚焦前端 UI 统一与代码整洁（仅在视觉噪声严重失控如正则库时，在保留全部功能的前提下做克制的界面信息重组）。
> - **现阶段不考虑 Paper / Dream Skin**（已在 Wave 0 剥离），等全站 UI 稳定后再基于 `--dsh-ui-*` token 设计正式主题系统。
> - **不要直接运行 `dsh-tavern start/restart`**，部署桌面端只走 `npm run sync:desktop`。

---

## 2. 已完成的工作

### 2.1 组件库 `@dsh-tavern/ui@0.2.0`（`dsh-tavern-ui`）
- **自研组件，React 与 ReactDOM 由宿主提供**：移除所有上游 DSH 私有依赖、移除 `:popover-open` 与 CSS Anchor Positioning，自带浮动定位引擎、`<Portal>`、Escape 栈管理、Container Query 响应式（`@container`）与移动端 `<Sheet>` 自动降级。
- **对齐 DSH 原生克制微圆角扁平风**：
  - `md` 控件 `32px` 高 / `8px` 圆角（主搜索框 `SearchInput`、常规 `Input`、工具栏按钮）；`sm` 控件 `28px` 高 / `6px` 圆角（行内与卡片操作按钮）。
  - 组件优先消费 `--dsh-ui-*` 语义 token，由 [dsh-host.css](../kit/src/tokens/dsh-host.css) 适配宿主 `--dsw-*`（后续宿主改色/换肤自动跟随）。
  - 新增关键业务基元：`<PanelPage>`（统一页面外框与 `16px/16px/20px` 边距）、`<List>` / `<ListRow>`（默认无分割线 + `gap: 2px` 柔和悬停）、`<Link>`、`<IconBadge>`、`Button` 的 `soft` / `pill` 变体、`PanelHeader.help`（统一 `?` 帮助弹层）。
- **Dumi 文档站修复**：修复行内 `<code>` 全涂黑（token 映射错绑到 `--dsh-ui-text`）与暗色模式表面层级变量，`npm test`（`kit build` + `dumi build` + 静态审计 + Playwright 桌面/手机回归）100% 通过。

### 2.2 酒馆前端迁移（`dsh-tavern` `feat/unified-ui-wave3`）
`src/client/features/*.js` 保留状态、RPC 与校验逻辑，已迁移的工作台直接使用 `tavern-plugin/src/ui/` 下的 TSX 视图。P2 清理了迁移期间保留的重复渲染分支。

- **Wave 0** (`ad4deaa3`)：建立 `src/ui/` TSX 构建链（`bin/build-tavern-client.mjs` 自动打入 `lib/client.js`）、`@layer dsh.host, dsh.legacy, dsh.tokens, dsh.base, dsh.primitives, ...` 样式防火墙（旧 `tavern.css` 压入最低优先级的 `dsh.legacy`）、剥离 Dream Skin / dsh-pocket 的旧样式覆盖，仍保留 Pocket 导航。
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
  - 8 个工作台的主列表已移除多处旧版 CSS 壳（`ap-*`、`dsh-tavern-wblib`、`dsh-tavern-rx-*` 等）与散装内联 `style`。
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

### 2.8 设置页和内置工作台（宿主 `0461a97a`、`ab4dda8f`）

- 宿主设置页及配套子包已接入组件库。命运之骰、叙事阻尼器、剧情罗盘、记忆簿、侧边导演已复用通用控件。骰子动画、剧情路线和对话展示仍由业务维护。
- 公共插件接口由宿主适配组件库。命运之骰、叙事阻尼器和剧情罗盘通过 `shared/build-plugin-client.mjs` 引入 `shared/plugin-workbench.js` 和对应 CSS。修改共享代码后需重建三个子包及宿主。
- 在酒馆仓库运行 `TAVERN_BROWSER_TESTS=1 TAVERN_PLUGIN_SHOTS=output/ui-plugin-kit node bin/test-tavern.mjs tests/mobile-plugin-controls-browser.test.mjs` 可复查窄屏交互与截图。浏览器使用模拟宿主，桌面重启和手机真机验收仍待完成。
- 本轮相关联测 263 项通过 262 项。侧边导演人物设计工具用例在迁移前的 `0461a97a` 同样失败。组件库 `npm test` 通过，另行运行的旧版 `test:contracts` 仍依赖已移除的 `kit/dist/tokens.css`。

### 2.9 工作台结构与桌面同步修复（组件库 `1f1042c`、宿主 `0e3768b2`）

- **设计取舍**　用户希望整页沿用本局设置、世界书库等先行页面的组织方式。第一轮换了基础控件，仍保留独立标题、帮助、嵌套背景和按钮装饰。第二轮将三个共享工作台的页框、标题、帮助和设置行交给组件库，调整记忆簿的工具栏、条目和设置抽屉、侧边导演的操作区、顶栏和标签排序，清理操作文案及翻译中的装饰性 Emoji。骰子蓄力与 3D 演出、剧情路线、对话等专用表现保留。仍需逐页检查残留业务样式。
- **桌面差异有两个来源**　此前只比对了应用安装目录，实际 Profile 中五个插件仍是旧版。另一个问题是宿主在窗口宽度 ≤1023px 时把鼠标按钮也放大到 40px。现已修正同步逻辑和触屏规则。测试分别模拟鼠标和触屏，检查记忆簿刷新按钮在桌面为 28px、触屏至少 40px。复现时分别记录窗口宽度、侧栏宽度和指针类型。
- **验收证据**　当轮组件库构建、浏览器回归、宿主类型和架构检查通过。相关联测 170 项中 169 项通过，剩余为 `tests/story-director.test.mjs` 的人物设计工具缺失，迁移前也能复现。未修改后端。第 2.8 节的旧契约测试问题仍单列。已核对主客户端、两份 CSS、启动器、五个插件和转换后的 STcontext。使用已安装插件前端跑过模拟宿主，截图在酒馆本地 `output/ui-26/`，未入 Git。常规浏览器测试读取仓库产物，不能证明桌面进程已加载新文件。

### 2.10 桌面圆角（2026-12-27，宿主 `be9c28fd`）

- DSH 0.3.0-rc.4 的 `dsh-client-ui-theme/src/styles/corner-shape.css` 在支持的浏览器中给所有元素及前后伪元素设置 `superellipse(1.5)`。即使半径为 9999px，开关仍会变方。宿主规则未分层，优先于 `dsh.primitives` 中的普通声明。组件库仅在需要圆形或胶囊的部位用 `corner-shape: round !important` 保护曲率。常规按钮和卡片继续跟随宿主。
- `tests/v2-contracts.mjs` 已模拟该层级并检查轨道与滑块。使用本机安装包的原始圆角 CSS 与打包客户端复拍全局设置，酒馆 `output/ui-corners/` 下的 `before-host.png` 可复现，`after-host.png` 与 `before-demo.png` 逐字节相同。组件库测试、宿主相关 52 项测试及安装目录核对通过。仍需在实际桌面窗口确认。

### 2.11 样式边界与回归（宿主 `324f0b37`）

- 单独加载 DSH 0.3.0-rc.4 的 `base.css`，同名 sm/md/lg/xl 半径会从酒馆的 6/8/12/14px 变成 8/12/16/20px。宿主适配器现保留酒馆尺寸，颜色与字体继续跟随 DSH。普通曲线沿用宿主，只有正圆、胶囊单独保护。
- CSS Modules 处理类名，`.dt-scope` 提供继承起点，`@layer` 排列优先级。三者都不阻止外部选择器命中。未分层普通声明优先于分层普通声明，重要声明的层顺序反转。不要通过全局重置或提高整个组件库的优先级处理局部冲突。浮层默认挂在 body，检查菜单与弹窗时另查挂载位置和继承值。
- 在模拟全局设置中关闭旧 CSS，`.dsh-tavern-global-settings` 的布局、内边距、字号及 `.fork-help-tip` 的外观均会改变。仍有混用的业务区，按区块迁移后再删规则。插件和自定义内容保持原有边界。
- 第 5.2 节新增 `desktop-theme-browser`，读取当前测试运行时的基础、曲率、配色、焦点、滚动条样式，结合打包客户端检查全局设置。宿主结构变更时先确认真实加载入口。当前相关测试 53 项通过。模拟截图在酒馆 `output/ui-corners/verified-{full,dark}.png`，未覆盖完整桌面外壳及所有插件。

### 2.12 真实桌面验收与开发截图（宿主 `a7945a4c`，仅测试和开发命令）

- 以后在酒馆仓库运行 `npm run shots:ui`。命令先重建同级组件库、三个共享工作台与宿主，随后用测试运行时的 DSH 主题和打包客户端生成全局设置、本局设置、五个工作台截图。默认输出到 `output/ui-native/`，可通过 `TAVERN_PLUGIN_SHOTS` 指定新目录。每次会覆盖同名图。开发截图用示例数据，桌面原图仅留本地，避免提交用户内容。
- 以 DSH 0.3.0-rc.4 实窗为参照。浅色、鼠标、1280×820、2 倍屏，右栏 384px，去掉顶栏后高 782px。已看本局设置、全局设置、命运之骰、侧边导演，检查剧情罗盘溢出。在骰子设置临时切换页面暗色属性后恢复，未改用户偏好。开关 36×20px、滑块正圆，设置分组 14px，小按钮 28px 高、6px 圆角。本机 `output/ui-real/dice-settings.png` 对照 `output/ui-native/fate-dice-settings-desktop-light.png`，顶部抽查的 40 个元素纵坐标、高度、字号、行高和前景背景色一致。截图仍有局部像素差异。相关测试 54 项通过。未完成全部真实交互、其他插件逐页验收和手机真机验收。
- 新增截图页复用 `openTavernSettings(t, { desktopTheme: true })` 和 `setDesktopDark`。保留标准文档模式、2 倍渲染、0.5px 边线和 5px 滚动条。宿主缺失时检查测试运行时，不手写替代色板。自定义主题及实际窗口尺寸另验。Paper 覆盖测试独立保存在 `paper-light`，默认对照用 `desktop-light` 和 `desktop-dark`。

### 2.13 组件库规范化升级与 DSH 0.3.0 单色风格对齐（2026-12-27）

为支撑后续酒馆视图层结构性重写（避免继续在旧布局上打补丁），先对 `@dsh-tavern/ui` 完成了规范收口与全站 56 页巡检修复：

- **对齐 DSH 0.3.0 原生单色极简体系**：去掉默认高饱和品牌蓝，全站强调色（`Switch` 开启态、`Checkbox` 选中态、`Button primary`）统一对齐 DSH 原生墨黑（亮色 `#141414` / 暗色 `#f2f4f8`，宿主端直连 `--dsw-alias-button-primary-fill`），仅语义状态（绿/橙/红）用彩色。
- **按钮与核心控件收口**：`Button` 收敛为 `primary / secondary（默认白底细框）/ soft / ghost` + `danger`（`outline`/`toolbar` 标为废弃兼容别名）；`Select` 默认改为 DSH 同款 `filled`（柔和浅灰填充无硬边框）；`Section` 标题改为深黑加粗、设置卡片改为纯白底细框；输入框/描边选择框常规态边框降为柔和 `--dsh-ui-border`。
- **清理重叠导出并新增高频组合原语**：移除 0 引用的 `SegmentedControl` 与 `FilterBar`；新增 `ActionInput`（常驻输入框 + 同行等高提交按钮）与 `SelectionBar`（统一批量选择状态栏）。
- **修复布局与文档缺陷**：修复 `Segmented` 在 `<Stack>` 中被拉伸留白、`SearchInput` 在 `<Stack>` 中被 `flex: 1 1 140px` 撑成 140px 高、`SettingRow` 窄栏短输入框意外折行悬空（水平态改为 `nowrap` + 短输入自动紧凑右对齐，长输入显式 `layout="vertical"` 满宽）、`Sheet`/`Dialog` 关闭按钮焦点环与形态、`tokens.md` 代码块运行报错。
- **验证**：组件库 `npm test`（含 Playwright 桌面/手机/宿主 token 适配及新增回归断言）、全站 56 个 Dumi 组件页面巡检、酒馆侧 `tsc --noEmit` 全部通过。

### 2.14 视图重写与窄栏回归（2026-12-27）

- **设置与迁移**。本局设置在标题帮助中说明作用范围。全局设置把开局默认拆成同级分组，模型方案从标题旁新建。插件安装、提供商 ID 输入支持回车。导出与导入共用固定操作区，含对话配图随导出清单提交。
- **详情与列表**。世界书保留注入位置键盘切换，批量调整移到设置标题。人物卡未绑定剧本时复用绑定菜单。预设、Skill、Guide 增加搜索。Skill 空用途仅在拖动时作为放置目标。正则库和人物卡批量操作复用 SelectionBar。
- **工作台**。导演的工具和提示模板各用一个菜单，保留输入草稿。记忆簿按类型筛选，罗盘区分数值预设和自定义输入，三个共享工作台按 stacked 参数纵排复合设置行。骰子、路线和对话等演出区保留。
- **排查入口**。组件库 `8fa29c2`、`45ca82b` 修复交互帮助重复链接与窄栏控件排版。340px 侧栏扣除画布、分组内边距和滚动条后，容器可用宽度不足 280px。检查真实分组宽度，避免只按视口尺寸判断。架构检查区分 `--dsh-ui-btn-*` 变量与已停用的类名。
- **验证**。宿主 `2ba549dc` 通过类型、构建、产物一致性和架构检查。相关测试 256 项通过，无跳过。组件库 `npm test` 通过。未执行桌面同步、重启或手机真机操作。
- **复拍**。在酒馆根目录运行 `TAVERN_PLUGIN_SHOTS=output/ui-final npm run shots:ui`。同目录补拍插件管理、导出、Skill、Guide 用 `TAVERN_BROWSER_TESTS=1 TAVERN_PLUGIN_SHOTS=output/ui-final node bin/test-tavern.mjs tests/rewrite-panels-browser.test.mjs`。后者还检查删除最后一个模型方案后的焦点。截图使用示例数据，未入 Git。不同页面覆盖程度有别，不能据此推断所有页面、语言和真机状态均已验收。

### 2.15 Wave D/E · 酒馆状态页、改卡记忆、人物卡扩展与全站 HelpTip 收口（2026-12-27）

- **全站旧 `HelpTip` 统一**：`src/client/settings-ui.js` 中的旧版裸 `?` `HelpTip` 直接桥接到 `@dsh-tavern/ui` 标准圆圈 `<HelpTip>`。
- **酒馆状态页重写（`src/ui/workbenches/StatusPanel.tsx`）**：将 `status-panel.js` 与 `play-controls.js` 的旧 `dsh-tavern-status-*` / `fork-status-*` DOM 全部迁入 TSX（`PanelPage`、`PanelHeader`、`Alert`、`Card`、`Section`、`List`、`ActionInput`、`Dropdown`），保留常驻状态栏 iframe（`.dsh-tavern-status-runtime`）与插件状态扩展槽。
- **改卡记忆重写（`src/ui/workbenches/CardMemory.tsx`）**：替代 `card-memory.js` 的裸 `<input>`/`<select>`/`<textarea>`/`<details>`，编辑经验改用 `<Dialog>`。
- **人物卡详情收口**：新增 `CardExtensionsPanelUi` 替代 `dsh-tavern-prompt-row` 左粗竖条老卡片；「文风参考」改用水平 `<SettingRow>` + `<Select>`；`MediaSummary` 封面补齐细边框。
- **叙事阻尼器 & 预设编辑器**：叙事阻尼器「判定模式」「阻尼模式」改用水平 `SettingRow + Select`；预设编辑页消除双返回头、收起 4 按钮到 `⋯` 菜单、删除重复 `Checkbox` 启用开关；组件库修复水平 `SettingRow` 右侧控件防挤压与 `Section` 标题窄栏防竖排折字。
- **游玩交互表单与变量回执**：新增 `PlayInteractionPanels.tsx`（`RegenGuideFormUi`、`PolishProgressUi`、`CandidateErrorBannerUi`），`TurnReceiptButton` 改用 `Dialog`，`variable-receipt.js` 告警与重试改用 `Alert`/`IconButton`，`worldbook-detail.js` 批量弹窗按钮与空态改用组件库。
- **Wave F · 素材包公共原语桥接**：`AssetPackPrimitives.tsx` 扩充 `PackButtonUi`、`PackErrorBoxUi`、`PackSearchBoxUi`、`PackSelectBarUi`、`PackSubpageHeaderUi`，让 8 个 `asset-pack-*.js` 文件共享的 6 个核心基元统一接入 `@dsh-tavern/ui`。
- **明确的阶段边界（已拍板）**：
  - **本阶段完成边界**：所有侧栏工作台、设置页、酒馆状态、改卡记忆、弹窗与 5 个内置插件前端统一到 `@dsh-tavern/ui` TSX。
  - **划归下一阶段独立专项**：中间对话流与输入框 Dock（消息楼层底部图标行、`dsh-tavern-dock-actions` 按钮条、`CandidateQuestion` 候选项卡片）暂保留 `tavern.css` 原样式，不在同一元素上混用 `dsh.primitives` 与 `dsh.legacy`（避免 `display: inline-flex`/`font-size` 压掉 `dsh.legacy` 层的 `display: none`/`font-size: 0` 响应式规则）。后续专项改造时须按「拆清纯图标与文字按钮组件 + 同步删除对应旧 CSS 规则 + 实窗截图确认」一步到位。
- **验证与同步**：组件库 `npm test` 通过；酒馆 `tsc`、`build:client`、`check:client`、`ui-architecture-audit`、核心浏览器与单元测试（68/68 + 9/9）全过；`output/ui-wave-e/` 亮/暗窄栏截图已复核；`npm run sync:desktop` 已同步至 `2da5bc82` 并逐字节核对安装目录。

## 3. Wave A–F 结束时的后续计划（历史）

### 桌面验收清单

1. 先按第 5.3 节只读核对。确认用户在最近一次同步后已完全退出并重开 DSH。记录 Profile、主题和窗口尺寸。没有实际窗口证据时，明确标注待验收。
2. 在同一窗口用本局设置对照全局设置、叙事阻尼器和命运之骰，用世界书库对照记忆簿。检查标题基线、留白、帮助、搜索、空状态、设置分组和操作层次。复查语音后端、配图、STcontext、切换/更新，尤其留意展开后是否出现旧式表单或多层卡片。
3. 用可恢复的数据走一遍设置排序与保存重开、骰子设置与长帮助、罗盘路线和筛选、记忆簿搜索与编辑、侧边导演 Guide 与输入区。检查焦点、底部遮挡和横向溢出。亮暗色、鼠标窄窗分别截原图，与 `output/ui-native/` 对照。
4. 有差异先确认加载副本，再查浏览器计算样式的来源、层级、媒体查询及翻译文案。共性问题回组件库修复，按第 5 节重建并复拍。桌面问题收尾后再开始下述 P3 路径。

### 3.1 先确认谁在提供页面

酒馆相对路径均从 `dsh-tavern/` 起算。先看 `bin/profile-configuration.mjs` 的 `mergeProfileManifest`，再核对实际 Profile。本机 `~/.dsh/profiles/tavern/package.json` 声明的是 `dsh-pocket@2.13.3`。从桌面分享链接到手机，页面仍由桌面的 Profile 提供。单改 `dsh-web-mobile` 可能完全看不到效果。

| 运行入口 | 默认布局来源 | 首先核对 |
| --- | --- | --- |
| Desktop / NEXT，包括它们分享的页面 | `dsh-pocket` | 右侧栏、抽屉、返回和设置入口 |
| Android 或 `DSH_TAVERN_MOBILE_LAYOUT=1` 的 CLI | `dsh-web-mobile` | WebView 软键盘、手势、文件和原生返回 |
| 普通 CLI 或远程服务器 | 按实际 Profile，普通 CLI 默认不强装布局 | 登录后可见的插件、无移动布局时的基础页面 |

两套移动外壳都含导航，同一 Profile 只应装载一套。优先让业务页面共用同一份数据和视图，保留各端导航与输入处理。`dsh-web-mobile` 的 `src/client/platform/breakpoints.ts` 用宽度 ≤1023px 且主指针为粗指针启用移动外壳，手机抽屉还要求宽度 <768px。340px 鼠标窄栏能验排版，触屏行为要另用 `hasTouch: true` 并检查 `matchMedia` 是否命中。

### 3.2 第一批建议只走通一项真实操作

1. 在测试会话记录玩家称呼原值。电脑从“本局设置”修改，关闭重开，确认保存。手机打开同一主机、同一局，核对新值，改回原值，再从电脑重开复查。
2. 在模拟宿主让保存请求失败一次。确认有明确提示，重试成功，重开后与真实保存值一致。再测软键盘遮挡、弹层返回、关闭后的焦点和滚动位置。
3. 先定位差异来自业务视图、容器宽度还是外壳。记录主机 Profile、客户端、指针、宽度、复现步骤和截图。优先修复可复现的问题。当前交接没有授权合并主线、重写外壳或改远程协议。

| 遇到的问题 | 从哪里查 |
| --- | --- |
| 保存、校验、选项丢失 | `tavern-plugin/src/client/features/` 和 `modules/`，配合 `tests/conversation-settings-browser.test.mjs` 查看请求和失败行为 |
| 本局设置排版或折叠状态 | `tavern-plugin/src/ui/settings/ConversationSettings.tsx`，共享外观再查组件库 `kit/src/components/` |
| 弹层、语言、主题错位 | `tavern-plugin/src/ui/bridge.tsx`、`src/ui/index.tsx` 和 `src/client/stylesheet.js`（后两项同在 `tavern-plugin/`） |
| 右栏误开或移动端返回 | `tavern-plugin/src/client/modules/sidebar-start.js`，再按 Profile 查对应外壳。改 `dsh-web-mobile` 先读其 `src/client/AGENTS.md` 及相关子目录说明，按 `index.tsx` 核对实际注册的效果 |

### 3.3 P4 实施前的样式基线

后续优先通过语义 token 适配主题。架构扫描仍包含历史样式，`0e3768b2` 实测为 955 处硬编码颜色、1389 处 `!important`。这些数字用于发现新增问题，不能据此判断某条规则可删。暂不恢复 Paper 或 Dream Skin。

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
8. **组件变更需更新酒馆锁定的本地包**
   - 按[本地包升级步骤](../README.md#酒馆使用本地包)更新版本、tarball 和锁文件。只改 `kit/dist` 不会影响酒馆。按第 5.1 节重建并验证后再执行 `npm run sync:desktop`。
9. **视觉改动必须用 Playwright 真实截屏自查，不要凭脑补交付**
   - 用真实 `client.js` 在 Playwright 里同时渲染多页拼图（亮色 + 暗色 + 真实空/满数据），肉眼比对边距、字号、圆角、行高、截断，问题往往一眼就能看出来。

10. **常驻面板要保留原 iframe**
    - 状态栏通过 `Tabs.items[].panelId` 绑定外部面板，由宿主控制显隐。省略该字段会多渲染空的 `tabpanel`，导致放大操作找不到正在运行的 iframe。用 `tests/manual-panel-docking-browser.test.mjs` 验证方向键切换、放大、返回及输入保留。

---

## 5. 开发与验收命令

以下按本机 macOS、两个仓库同级、已安装依赖编写。先读酒馆根目录 `AGENTS.md`。业务改动验证后只提交本次文件，分支沿用第 1 节的用户约定。文档修改无需重新部署。

### 5.1 构建与检查

```bash
cd /Users/timel/Code/JS/dsh-tavern
# 使用 pnpm 11.8.0
pnpm install --frozen-lockfile --ignore-scripts
npm run check:ui
# 改过 shared/plugin-workbench.* 时重建三包。根目录 check:client 不覆盖这三包。
for plugin in fate-dice narrative-damper plot-compass; do
  node "tavern-plugin/packages/dsh-tavern-$plugin/build.mjs" || break
done
# 包含配图、宿主、移动包和独立打包组件库的启动器
npm run build:client
npm run check:client
git diff --check
```

若架构检查报错，先查变更来源。仅在确认指标下降时再用 `node bin/ui-architecture-audit.mjs --write-baseline` 收紧基线，提交前检查 `config/ui-architecture-baseline.json` 的差异。

### 5.2 接手时可先跑的相关测试

在酒馆根目录执行。`bin/test-tavern.mjs` 会加载宿主环境，`TAVERN_BROWSER_TESTS=1` 启用需显式打开的浏览器用例。换机器时先确认 DSH 安装路径。

```bash
TAVERN_BROWSER_TESTS=1 \
DSH_ROOT="/Applications/DeepSeek Harness.app/Contents/Resources/app.asar/dsh" \
node bin/test-tavern.mjs \
  tests/ui-architecture-guard.test.mjs \
  tests/desktop-theme-browser.test.mjs \
  tests/ui-runtime-baseline-browser.test.mjs \
  tests/plugin-components-browser.test.mjs \
  tests/conversation-settings-browser.test.mjs \
  tests/manual-panel-docking-browser.test.mjs \
  tests/phone-right-panel-guard-browser.test.mjs \
  tests/mobile-plugin-controls-browser.test.mjs \
  tests/mobile-settings-narrow-browser.test.mjs
```

此前用 `521f4e38` 和 DSH `0.3.0-rc.4` 跑过以上 8 个文件，35 项通过，0 跳过。各阶段的用例有重叠，勿累加。按本轮实际改动补充相关测试，例如全局设置用 `tests/global-settings-browser.test.mjs`，编辑草稿用 `tests/preset-editors-browser.test.mjs`。全量酒馆测试留给发布。

### 5.3 视觉与桌面验收

- 本机参考图在酒馆 `output/ui-p25/overview-light.png` 和 `output/ui-p25/overview-dark.png`，同目录另有 44 张原图。它们是 `cfbd1e4e` 的模拟宿主截图，未入 Git。最后的插件清理另有浏览器测试。换机器后可用 `tests/fixtures/tavern-settings-browser.mjs` 的 `openTavernSettings` 加载打包客户端，按第 4 节重新截图。
- 核对首屏能否看到真实条目、长标题是否挤掉操作、滚动到底能否保存、失败后能否重试。建议同时覆盖亮色 390px、暗色 340px，并对同一宽度切换明暗。截图拼接后再看原图，避免缩略图掩盖截断。
- 第 2.9 节的历史参考图在 `output/ui-26/`，例如 `fate-dice-settings-narrow-dark.png`、`memory-edit-desktop-light.png` 和 `expanded-360.png`。重拍用新的输出目录，保留对照图。
- **只验收时直接运行下方只读检查。** 代码修改、验证和本地提交后才在酒馆根目录执行 `npm run sync:desktop`。同步脚本按 Profile 解析路径，以下命令使用本机默认路径。移动包另在实际加载它的环境验证。
- `bin/dev-sync-desktop.mjs` 对 Profile 中已有的同版本内置插件只更新前端和来源记录，保留后端、设置和禁用状态。独立版本、Git 工作副本、本地修改等会跳过。遇到差异先查 `.tavern-source.json`、版本与同步日志，不要强行覆盖。上次六个插件的前端和来源记录备份在本机 `~/.dsh/dsh-ui-backup.3Outw3/`。

```bash
cd /Users/timel/Code/JS/dsh-tavern
(
  set -e
  for file in lib/client.js lib/client-assets/tavern.css lib/client-assets/theme.css packages/dsh-tavern/client.js; do
    cmp "tavern-plugin/$file" "$HOME/.dsh/apps/dsh-tavern/tavern-plugin/$file"
  done
  for plugin in fate-dice narrative-damper plot-compass memory-book story-director; do
    file="dsh-tavern-$plugin/client.js"
    cmp "tavern-plugin/packages/$file" "$HOME/.dsh/profile-data/tavern/data/plugins/$file"
  done
  # STcontext 安装时会移动设置入口，先应用相同转换再比较。
  node --input-type=module <<'JS'
import { readFileSync as read } from 'node:fs'
import { strictEqual } from 'node:assert'
import { moveStcontextSettingsToPluginManager as adapt } from './tavern-plugin/lib/domain/bundled-plugin-release.js'
const file = 'dsh-tavern-STcontext/client.js'
strictEqual(adapt(read('tavern-plugin/packages/' + file, 'utf8')) ===
  read(process.env.HOME + '/.dsh/profile-data/tavern/data/plugins/' + file, 'utf8'), true, 'STcontext 前端不一致')
JS
  echo '安装目录与 Profile 前端核对通过'
)
```

同步后请用户完全退出并重开桌面版。汇报时分别列出自动测试、模拟宿主截图、安装目录核对和真机操作结果，未覆盖的项目单列。

---

## 6. 维护时如何取舍

- **先看玩家要完成的操作。** 首屏优先展示内容和主操作，次要工具按需展开。会改变数据、产生费用或影响当前会话的提示应靠近触发点。保留入口、默认值、校验、失败恢复与保存时机。
- **共享外观放组件库，业务规则留在酒馆。** 跨页面重复的视觉和交互问题回到 `kit/src/` 解决。某一页的字段顺序、错误文案、保存条件在该页处理。新页面直接使用组件，避免重新引入遍历 React 子树替换控件的逻辑。
- **清理前追踪调用链。** 同时检查源码、动态类名、插件公开接口、主题、模板和测试。特别留意 `inline-field.js` 的输入法、焦点与提交逻辑，素材包错误隔离、旧卡自定义内容和宿主未就绪的恢复路径。仓库内搜不到调用只能作为线索。插件适配的处理见第 2.7 节。
- **用结果判断是否完成。** 正常路径能保存、异常路径能恢复、窄屏能完成操作、明暗色均可读。保留代表性对比图，说明未解决的问题和版本边界，方便下一位继续验证。
