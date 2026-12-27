# DSH Tavern 视图层结构性重写手册（UI Rewrite Playbook）

> 当前构建、包版本与验收范围见[路线图](./ROADMAP.md)。下文的分阶段进度与待办保留为历史记录。

本文档用于指导后续 Agent 对 DSH Tavern 全部自有前端页面进行**结构性视图重写**。
目标不是“把旧 DOM 翻译成新组件”，而是以 **DSH 0.3.0 原生单色极简风格** 与 [`DESIGN-PRINCIPLES.md`](./DESIGN-PRINCIPLES.md) 为准绳，把每个页面重构为克制、统一、语义自洽的现代桌面/移动端界面。

---

## 1. 重写边界与铁律

- **不动底层，只重写视图（路线 A：视图全进 `src/ui/**/*.tsx`）**：
  - 保留后端逻辑、RPC 协议、设置项语义以及 `tavern-plugin/src/client/features/*.js` 中的状态、校验与失败恢复逻辑；保持原有 `.js` 文件名不动以防与 `origin/main` 产生大面积冲突。
  - **所有 UI 渲染一律迁入 `tavern-plugin/src/ui/**/*.tsx`**（受 `tsc --strict` 校验并直接消费 `@dsh-tavern/ui`），原 `.js` 仅保留状态控制器与 RPC 回调，逐步清空其中的 `h("div", { className: "dsh-tavern-..." })` 旧 DOM。
- **禁止 1:1 机械翻译旧布局**：
  - 旧界面只作为**功能清单参考**（有哪些项、触发什么操作），绝不作为排版或控件选型参考。
- **共性问题回组件库，不在页面打补丁**：
  - 遇到通用交互模式缺失或组件布局缺陷，先在 `dsh-tavern-ui/kit/src/` 解决并执行 `npm --prefix kit run build`，再在酒馆使用。
- **严禁半吊子混搭 `dsh.primitives` 与 `dsh.legacy`（对话主界面边界）**：
  - 凡是依赖 `tavern.css`（`dsh.legacy` 层）通过 `display: none`、`font-size: 0` 等规则控制手机/桌面显隐或纯图标折叠的区域（如消息气泡底部操作行、输入框上方 `dsh-tavern-dock-actions`、`CandidateQuestion`），**禁止**直接把 `<button>` 替换成组件库 `Button`/`Card` 而不删除对应旧 CSS（更高优先级的 `dsh.primitives` 样式会覆盖 `dsh.legacy` 显隐规则导致布局错乱）。
  - 这类区域划归独立的「对话流与输入框 Dock 专项」，改造时必须先拆清组件职责（例如纯图标行用独立 `<IconButton>`、Dock 条用独立 `ComposerDockBar.tsx` + JS 视口判断），同步删除对应旧 CSS 规则，并在真实对话界面截屏验收。
- **仓库纪律**：
  - 未经用户明确允许，不 `git push`，不合并 `feat/unified-ui-wave3` 到 `main`，不直接运行 `dsh-tavern start/restart`（桌面端同步仅用 `npm run sync:desktop`）。

---

## 2. 视觉基准（对齐 DSH 0.3.0 原生风格）

组件库 `@dsh-tavern/ui` 已统一对齐 DSH 0.3.0 单色极简体系，页面只需直接使用默认语义，无需手写颜色：

- **单色黑白灰为主，仅状态用彩色**：
  - `Button primary`：墨黑底白字（暗色自动反转为近白底黑字），每个视觉区域/弹窗**最多 1 个**。
  - `Button secondary`（默认）：白底 + 极细淡灰边框，悬停微灰。
  - `Button soft`：极浅灰高亮入口或激活胶囊。
  - `Button ghost` / `IconButton`：无边框辅助动作与工具栏图标。
  - `Switch` / `Checkbox`：开启/选中态均为墨黑（暗色反转），不使用高饱和品牌蓝。
  - 仅 `success`（绿）、`warn`（橙）、`error / danger`（红）使用彩色。
- **控件默认形态**：
  - `Select` 默认 `filled`（柔和浅灰填充、无硬边框、`8px` 圆角、`32px` 高）。
  - `Segmented` 默认按内容宽度包裹；整行均分时显式传 `fullWidth`。
  - `Section variant="settings"` 为纯白底 + 极细淡灰边框 + `14px` 圆角，分组标题深黑加粗。
  - 水平 `SettingRow` 严禁被动折行悬空：短控件与极短单行文本 `Input` 自动单行右对齐；长文本/多控件显式 `layout="vertical"` 满宽。

---

## 3. 验收红线清单（Anti-Patterns）

每重写完一个页面，必须逐条核对以下 15 条红线，**有一条不满足即视为未完成**：

| # | 禁止出现的坏模式 | 唯一正确替代 |
| --- | --- | --- |
| 1 | 用 `Checkbox` 当功能开关，或用 `Switch` 做批量多选 | 即时开关用 `Switch`；多选/表单提交项用 `Checkbox` |
| 2 | 用一排散装按钮模拟单选，或在设置行（`SettingRow`）内用 `Segmented` 选枚举配置 | 顶部高频视图/筛选切换用 `Segmented`；**设置行内的枚举配置项（无论 2 项还是多项）一律用水平 `SettingRow` + `Select`** |
| 3 | 用 `Dropdown` 选配置值，或把命令动作塞进 `Select` | 选值用 `Select`/`Combobox`；命令菜单用 `Dropdown`/`Menu` |
| 4 | 用 `Alert` 堆砌普通功能介绍或操作说明 | 解释收进 `?` `HelpTip` 或一行 `Text(variant="caption" tone="secondary")`；`Alert` 仅用于警告/错误/风险 |
| 5 | 同一屏幕/区块出现多个 `primary` 按钮，或使用废弃的 `outline`/`toolbar` | 每区最多 1 个 `primary`，其余用 `secondary`/`soft`/`ghost`；同行主动作放最右侧 |
| 6 | 手写 `Stack`/`Inline` 拼接“输入框 + 提交按钮”或“批量选择栏” | 统一使用 `<ActionInput>` 与 `<SelectionBar>` |
| 7 | 空数据时渲染空壳大白框只在右边放一个 `+` 按钮 | 使用紧凑 `<EmptyState>`，新建动作放在 `PanelHeader` 或 `Section.action` |
| 8 | 卡片套卡片、分组内嵌套子分组标题、三层边框叠放 | 页面最多两层表面（画布底 + 一层容器），扁平拆分为平级 `Section` |
| 9 | 340–390px 窄栏下设置行输入框掉到下一行左下角悬空 | 极短文本放水平 `SettingRow` 自动紧凑右对齐；长输入/多控件显式 `layout="vertical"` 100% 满宽 |
| 10 | 工具栏/工作台底部同时混排 3 种以上按钮风格（`soft` + `ghost` + `secondary`） | 底部控制区最多保留 2 层视觉层级，次级工具收入菜单或折叠区 |
| 11 | 出现双返回头（如 `← 返回预设` 下再套 `← 标题`），或子页头横排 ≥3 个按钮 | 子页仅允许 1 个 `<SubpageHeader>`；超过 2 个操作（如导出/重命名/删除）一律收进右上角 `⋯` `<Dropdown>` |
| 12 | 同一条目/表单内用两个控件控制同一布尔状态（如卡片右上角 `Switch` + 底部 `Checkbox`） | 单个布尔状态全页只保留唯一主控件，禁止重复表达 |
| 13 | 长表单（≥3 字段）直接塞进列表/卡片并发生底部裁切或视觉挤占 | 复杂编辑优先独立编辑子页（`SubpageHeader` + `ActionDock`）或统一抽屉/弹窗；复选框组用 `<Field>` 分组留白，底部留足安全间距 |
| 14 | 卡片之间裸夹纯黑正文说明、手写裸 `?` 字符、或封面空占位无浅底边框 | 独立说明用 `<Text variant="caption" tone="secondary">` 或收进 `<HelpTip>`；所有问号必须用 `<HelpTip>`；媒体/封面占位必须带 `surface-sunken` 浅底 + 细边框 |
| 15 | 重写后的页面仍残留历史 CSS 类名（`ap-*` / `dsh-tavern-*` / `fork-*`）或裸 `<button>`/`<input>` | 除测试/宿主明确挂载点外一律清零，并用第 5 节门禁命令扫描确认 |

---

## 4. 全站页面重写矩阵（按建议推进波次）

所有页面必须归入 5 类标准原型之一：**① 资源列表页**、**② 对象详情/编辑页**、**③ 配置设置页**、**④ 任务/向导页**、**⑤ 交互工作台**。

### Wave A · 高频标杆页（最先重写，立样板）

| 页面 | 标准原型 | 当前主要病灶 | 重写目标结构 |
| --- | --- | --- | --- |
| **本局设置** (`ConversationSettings.tsx`) | ③ 配置设置页 | 同分组内左右/上下排混杂；长短输入不统一；多处辅助提示散落 | `PanelHeader(含模板 Dropdown)` → 扁平 `Section(settings)`，同类聚合（开关聚一起、下拉/短输入单行、双模型选择 `vertical` 满宽） |
| **全局设置** (`GlobalSettings.tsx`) | ③ 配置设置页 | 「开局默认」存在分组套子分组；「模型方案」为空时渲染空壳大框 + `+` 号；`Alert` 偏多 | 拆平为同级 `Section(settings)`；空模型方案改为 `Section.action` 新建按钮 + 紧凑空态；说明进 `HelpTip` |
| **酒馆插件** (`ModConfigPanel.tsx` / 插件管理) | ④ 任务/向导页 + ① 列表 | 安装输入框换行配两枚按钮；大段说明文字直接摊在表单中间；卡片操作层次弱 | `PanelHeader(右上角「上传 ZIP」secondary)` → 顶部 `<ActionInput>`（粘贴地址 + `安装`）→ 说明进 `?` → 已装插件 `<Card>` 列表（停用/启用 `secondary`，删除 `ghost + danger`） |
| **导出与导入** (`ResourcesAndTransfer.tsx`) | ④ 任务/向导页 | 顶部扁平文字切换 + 散装快捷按钮 + 列表 `Checkbox` 与底部 `Switch` 混用 | `PanelHeader` → `<Segmented fullWidth>`（导出 / 导入）→ 顶部轻量 `<SelectionBar>` → 勾选清单 → 底部固定 `<ActionDock>`（选项 `Checkbox` + 唯一 `primary` 提交） |

### Wave B · 核心详情与服务配置页

| 页面 | 标准原型 | 当前主要病灶 | 重写目标结构 |
| --- | --- | --- | --- |
| **模型服务 / 路由** (`ProviderRouting.tsx`) | ③ 配置设置页 | 固定上游手写标签+输入框；“允许回退”用 `Checkbox` 而非 `Switch`；操作按钮大小混杂 | `Section(settings)` + 布尔开关改 `<Switch>` + 上游提供商改用 `<ChipInput>` 或 `<ActionInput>` |
| **世界书详情** (`WorldbookWorkbench.tsx`) | ② 对象详情/编辑页 | 「注入位置」用 3 个折行按钮代替单选；绑定卡片按钮与列表间距不齐 | `SubpageHeader` → `Section(settings)`（全局生效 `Switch` + 注入位置 `Select`/`Segmented`）→ 绑定人物卡 → 条目 `<Toolbar>` + `<List>` |
| **人物卡详情** (`CardLibrary.tsx`) | ② 对象详情/编辑页 | `+ 剧本` 灰底胶囊与 `+ 绑定世界书` `soft` 按钮两套风格并存；底部区域层次略散 | `SubpageHeader` → 封面摘要 + 唯一通栏 `primary`「开始游玩」→ 扁平折叠 `Section(plain)`，统一添加入口风格 |

### Wave C · 其余列表工作台与内置插件

| 页面 | 标准原型 | 重点收口项 |
| --- | --- | --- |
| **预设中心 / Skill / Guide / 人设 / 剧本库** | ① 资源列表页 | 逐页对照正则库样板：统一 `PanelHeader` + 单行 `Toolbar(SearchInput)` + 无分割线 `<List>` 或无嵌套 `<Card>` + `<SelectionBar>` + `<EmptyState>` |
| **正则库** (`RegexLibrary.tsx`) | ① 资源列表页（现行标杆） | 保持现有架构，仅将批量条收敛为 `<SelectionBar>`，同步新单色主题 |
| **侧边导演** (`dsh-tavern-story-director`) | ⑤ 交互工作台 | 收敛底部操作区：去掉 3 排不同风格按钮混堆，最多保留 2 层（如顶部轻量快捷提示 + 底部输入框与工具菜单） |
| **命运之骰 / 叙事阻尼器 / 剧情罗盘 / 记忆簿** | ⑤ 交互工作台 | 保留业务演出区，逐页核对设置抽屉、筛选条、空状态与帮助弹层是否严格符合第 3 节红线 |

### Wave D · 编辑器统一与历史样式清零

| 范围 | 核心目标 |
| --- | --- |
| **预设 / 正则 / 世界书编辑器** | 消除双返回头、收起 ≥3 个子页头操作到 `⋯` 菜单、删除同一开关的 `Switch + Checkbox` 重复控件、修复正则编辑底部裁切、单色化世界书状态圆点 |
| **人物卡详情 & 导入页微调** | 人物卡 `+ 剧本` 裸 `?` 换 `<HelpTip>`、补齐封面空占位浅底细框；导入页卡片间说明文字降级为弱化 `caption` |
### Wave E · 酒馆状态页与 `src/client/` JS 侧残留块

| 范围 | 标准原型 | 重点收口项 |
| --- | --- | --- |
| **酒馆状态页** (`features/play-controls.js` → `StatusPanel.tsx`) | ③ 配置/状态页 + ⑤ 工作台 | 将 `dsh-tavern-status-*` 旧 DOM 全部迁入 `src/ui/workbenches/StatusPanel.tsx`（`PanelPage`、`PanelHeader`、`Section`、`EmptyState`、`Alert`），保留插件状态扩展槽与常驻 iframe |
| **状态栏控件与卡片记忆** (`status-panel.js`、`card-memory.js`) | ⑤ 交互工作台 / ② 详情 | 抽离视图到 `src/ui/`，消除裸 `<button>` 与旧类名 |
| **人物卡/世界书 JS 侧残留** (`card-library.js`、`card-organization.js`、`worldbook-detail.js`) | ① 列表 / ② 详情 | `文风参考` 等行内配置改用标准 `SettingRow + Select`，清理剩余旧 `InlineField` 与老卡片壳 |

### Wave F · 素材包与舞台管理体系（公共原语已桥接，子页按需深化）

| 范围 | 状态与后续目标 |
| --- | --- |
| **公共原语层** (`AssetPackPrimitives.tsx` + `asset-pack-ui.js`) | **已完成**：8 个 `asset-pack-*.js` 共用的 `Button`、`ErrorBox`、`SearchInput`、`SelectionBar`、`SubpageHeader`、`PanelBoundary` 已统一桥接到 `@dsh-tavern/ui` |
| **子页业务视图深化** (`asset-pack-*.js`) | 后续按需将具体业务表单/列表逐页抽离至 `src/ui/asset-packs/*.tsx`，保留舞台皮肤与旧卡自定义内容边界 |

### 已实施专项 · 对话流与输入框 Dock

| 范围 | 核心目标 |
| --- | --- |
| **对话流操作区** (`play-controls.js` `CandidateAction`、`dsh-tavern-dock-actions`、`turn-actions.js`、`CandidateQuestion`) | 拆清消息气泡纯图标行（`IconButton`）与输入框 Dock 文字条（`Button` + `Dropdown` + 视口判断），同步删除对应 `tavern.css` 旧 `.dsh-tavern-choice-trigger` / `.dsh-tavern-question` 规则，为 P4 主题系统扫清双轨样式障碍 |

---

## 5. 单页重写标准 SOP（给后续 Agent 的执行流程）

每次只重写 **1 个页面（或 1 组强关联页面，如全局+本局设置）**，严格按以下 6 步推进：

1. **摸清功能清单与现有测试**
   - 阅读目标 TSX 文件、对应的 `features/*.js` 控制器以及 `tests/*-browser.test.mjs`，列出所有交互入口、校验、草稿保留、失败重试与测试选择器（`data-testid` / `role` / `aria-label`），确保重写不丢任何功能。
2. **套入标准原型，先定结构再写代码**
   - 明确该页属于 5 类原型中的哪一类，对照第 3 节 15 条红线列出要删掉的旧布局和替换的组件。
   - 如发现组件库缺少通用能力，先改 `dsh-tavern-ui/kit/src/` 并运行 `npm test`，再[更新酒馆本地包](../README.md#酒馆使用本地包)。
3. **重写视图层（纯组件库组合）**
   - 不引入旧 CSS 类名，不写散装外观内联 `style`，严格遵守 4 级按钮与控件选型树。
4. **构建、静态门禁与自动化测试**
   - 按 [`HANDOFF.md`](./HANDOFF.md) 第 5.1 节重建受影响产物（`tsc`、`build:client`、`check:client`、`ui-architecture-audit`），跑对应页面的浏览器回归测试。
   - 对本次重写的目标文件执行历史样式门禁扫描，确认无残留旧样式类、废弃按钮变体与裸控件：
     ```bash
     grep -En "ap-[a-z0-9-]+|dsh-tavern-[a-z0-9-]+|fork-[a-z0-9-]+|variant=[\"'](outline|toolbar)[\"']|<button\b|<input\b|style=\{\{" tavern-plugin/src/ui/<目标文件>.tsx
     ```
5. **真实截图自查（亮暗色 + 窄栏）**
   - 运行 `npm run shots:ui` 或对应 Playwright 截图脚本，检查 **390px 亮色 + 340px 暗色** 原图：核对标题基线、首屏内容、窄栏无折行悬空、无横向溢出、暗色对比度。
6. **汇报与同步**
   - 按“改动清单 / 红线自查结果 / 自动测试 / 截图核对 / 待真机验收项”简明汇报；确认后用户可按需执行 `npm run sync:desktop` 并在真实桌面端重启验收。

---

## 6. 派单给未来 Agent 的可直接复用模板

下次让 Agent 重写某个页面时，可直接复制以下指令（替换方括号内容）：

> 请阅读 `dsh-tavern-ui/architecture/DESIGN-PRINCIPLES.md`、`UI-REWRITE-PLAYBOOK.md` 和 `HANDOFF.md`。
> 本次任务：按 Playbook 中的标准原型与 15 条红线，对酒馆的 **【填写页面名，如：酒馆插件管理页 / 本局设置】** 做结构性视图重写。
> 要求：
> 1. 底层逻辑、RPC 和状态控制器不动，先列出现有功能清单与违背红线的点，再动手重写视图；
> 2. 严格使用 `@dsh-tavern/ui` 现有语义组件（单色 DSH 0.3.0 风格、`ActionInput`、`SelectionBar`、`SettingRow` 等），不抄旧布局；
> 3. 完成后跑通构建、类型检查、架构检查与对应浏览器测试，并生成亮/暗色窄栏截图肉眼自查后再汇报。
> 4. 未经我允许不要 `git push` 或合并 `main`。
