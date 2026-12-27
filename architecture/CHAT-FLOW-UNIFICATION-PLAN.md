# 对话流与交互区统一化方案（Chat Flow Unification）

> **盘点基线（2026-12-28）**：
> - 组件库 `dsh-tavern-ui`：`main`（`@dsh-tavern/ui@0.2.1`）
> - 酒馆主仓库 `dsh-tavern`：`feat/unified-ui-wave3 @ 06f9864a`
> - 关联方案：[独立轻量移动壳方案](./THIN-MOBILE-SHELL-PLAN.md) · [左侧会话目录统一化方案](./SESSION-DIRECTORY-PLAN.md) · [设计原则](./DESIGN-PRINCIPLES.md)
>
> **定位**：针对窗口中间“对话流、楼层操作、输入区 Dock、顶栏工具与浮层”长期处于**桌面端 7,455 行手写旧 JS + 30+ 个零散宿主槽位**，而**移动端另起一套精简 TSX**的双轨分叉问题，提出**一套全端共享 `src/ui/chat/` TSX 实现 + 桌/手两层极薄适配壳**的彻底收口方案。

---

## 一、现状全景盘点：电脑端中间对话区到底注入了什么？

前几波统一化（Wave 0–3、Wave A–F、P1–P5）已经将右侧工作台、左侧会话目录、设置页、全局弹窗与 5 个内置插件前端迁入 `tavern-plugin/src/ui/**/*.tsx`。但窗口中间的整个对话主区域，桌面端仍保留着 **7 个核心旧 JS 文件（共 7,455 行）** 与 **381 处旧 CSS 对话流选择器**（`tavern.css` 283 处、`theme.css` 98 处、`host-overrides.css` 2 处）：

| 旧文件（`tavern-plugin/src/client/`） | 行数 | 当前职责 |
| --- | ---: | --- |
| `features/story-transcript-list.js` | 1,960 | 接管 `conversation.chat.flow`，实现故事投影楼层列表、按需挂载/卸载、楼层正文、思维链、工具调用、版本翻页与楼层操作 |
| `features/play-controls.js` | 1,950 | 注册顶栏屏蔽/按钮、9 处 `input.dock` 面板、候选项、重生成/正文编辑、回退、压缩检查点、舞台/BGM 入口与回到最新 |
| `features/assistant-renderer.js` | 1,428 | 覆写 `conversation.chat.node`（`assistant-step` / `user`）、历史楼层分叉/补配图、脚本运行时生命周期 |
| `modules/turn-rail.js` | 846 | 右侧楼层跳转刻度列（DOM 观测、滚动位置计算、刻度渲染与悬浮预览） |
| `modules/view-tabs.js` | 558 | 包裹 `conversation.session.header`、接管“更多视图”菜单与顶部标签排序/显隐 |
| `features/reply-observer.js` | 485 | 回复状态观察器、插件输入框停靠区（`TavernComposerSlot`）与输入卡内紧凑工具（`TavernComposerTools`） |
| `features/message-deletion.js` | 228 | 批量删除消息命令与底部确认停靠条 |

按窗口中间**从上到下**的空间结构，电脑端直接向 DSH 宿主注入的内容可分为 4 层：

### 1.1 顶部栏与视图切换区（`conversation.session.header*` & `conversation.view`）

| 宿主槽位 / 机制 | 注册 ID / 形式 | 源码位置 | 职责说明 |
| --- | --- | --- | --- |
| `conversation.session.header` | 包裹原生组件 | `modules/view-tabs.js:328` | 接管“更多视图”菜单（`TavernHostViewsMoreMenu`），并按偏好控制顶部标签排序/显隐 |
| `conversation.view` | `dsh-tavern:full-context` / `gallery` / `polish` | `main.js:1244-1247` | 注入 3 个整页级视图标签（完整上下文、画廊、精修对比） |
| `conversation.session.header.actions` | 屏蔽 2 项 + 新增 3 项 | `play-controls.js:1765-1827`<br>`assistant-renderer.js:1378` | 屏蔽 `agent-preset`、游玩态 `subagent-catalog`；新增**沉浸模式**、**只读子 Agent 菜单**及无界面**人物卡脚本运行时** |
| `conversation.session.header.utilities` | 屏蔽 4 项 + 新增 9 项 | `play-controls.js:1761-1940` | 屏蔽 `bottom-toggle`、`open-in-app`、`session-log-download`、手机 `context-diagnostics`；新增**酒馆顶栏项**（含 `tavern.play.readout`）、**卡片/Gal 舞台切换**、**BGM 播放器**、**插件顶栏工具槽**；同时借宿 4 个全会话常驻无界面/浮层设施：**长按发送键监听**、**楼层跳转刻度列**、**上下文窗口浮层**、`dsh-fork-play-chrome` |

### 1.2 中间核心对话流本体（`conversation.chat.*` & `conversation.hero.*`）

| 宿主槽位 | 注册 ID / Key | 源码位置 | 职责说明 |
| --- | --- | --- | --- |
| `conversation.chat.flow` | 包裹原生 `ChatFlow` | `host/chat-flow.js`<br>`story-transcript-list.js:1862` | 故事模式下整块替换为 `TavernStoryTranscriptFlow`（故事投影 + `IntersectionObserver` 按需挂载 + HTML 沙箱 + 压缩节点回插）；非故事/调试态回退原生流 |
| `conversation.chat.node` | `assistant-step` / `user` | `assistant-renderer.js:1383-1413` | 覆写原生流节点：隐藏内部 seed、思维链流式槽、DM 前台记录、`TavernAssistantNodeView`、`TavernUserNodeView` |
| `conversation.chat.node` | `manual-compaction` / `compaction` | `play-controls.js:1907-1912` | 玩家压缩结果与压缩检查点节点视图 |
| `conversation.chat.assistant-actions` | `turn-actions` / `rollback-to` / `fork` / `illustrate` | `play-controls.js:1851,1913`<br>`assistant-renderer.js:1415-1426` | 回复底部操作行：重生成/编辑/变量回执/更多菜单、回退到此轮、从此轮分叉、补配图 |
| `conversation.hero.brand.mark` | 替换品牌标志 | `features/sidebar.js:2676` | 空会话欢迎页替换为 DSH Tavern 锁标 |

### 1.3 输入框周边与浮层（`conversation.input.*` & 输入行为钩子）

| 宿主槽位 | 注册 ID（按 `order`） | 源码位置 | 职责说明 |
| --- | --- | --- | --- |
| `conversation.input.dock` | `-300` `dsh-tavern-reply-observer` | `reply-observer.js:464` | 回复状态观察器（驱动插件与状态同步） |
| `conversation.input.dock` | `-290` `dsh-tavern-plugin-slot` | `reply-observer.js:469` | 插件停靠区（`TavernComposerSlot`） |
| `conversation.input.dock` | `-200` `dsh-fork-session-shell` | `play-controls.js:1900` | 卡片舞台宿主（`CardStageHost`）+ Galgame 舞台宿主（`GalStageHost`） |
| `conversation.input.dock` | `-130` `dsh-tavern-candidate-actions` | `play-controls.js:1855` | 游戏模式页（`GamePage`）+ 候选项操作条（`CandidateDockActions`）+ 压缩状态条 + 改卡联动控制 |
| `conversation.input.dock` | `-120` `dsh-tavern-question` | `play-controls.js:1865` | 被取代轮次报错横幅 + 历史投影 + **下一步行动候选项卡片（`CandidateQuestion`）** |
| `conversation.input.dock` | `-115` `dsh-tavern-candidate-guide` | `play-controls.js:1875` | 重新生成候选项引导面板（`CandidateGuidePanel`） |
| `conversation.input.dock` | `-110` `dsh-tavern-regen` | `play-controls.js:1942` | 重新生成正文面板（`RegenPanel`）+ 正文编辑面板（`BodyEditPanel`） |
| `conversation.input.dock` | `-100` `dsh-tavern-message-deletion` | `message-deletion.js:221` | 批量删除消息停靠确认条（`TavernMessageDeletionDock`） |
| `conversation.input.dock` | `+500` `dsh-tavern-player-action-draft` | `main.js:1472` | 玩家行动草稿/卡片引用条（`TavernPlayerActionComposer`） |
| `conversation.input.right` | `-290` `dsh-tavern-plugin-tool`<br>`+100` `dsh-tavern-background-model` | `reply-observer.js:476`<br>`main.js:1490` | 输入框右侧（发送前）插件小图标（如剧情罗盘）与后台模型状态标签 |
| `conversation.input.overlay` | `dsh-fork-jump-latest` | `play-controls.js:1919` | 右下角“回到最新”悬浮按钮（`ChatJumpLatest`） |
| 宿主输入行为钩子 | placeholder / `@` 引用 / 选区守卫 | `main.js:954,1459`<br>`composer-selection-guard.js` | 替换默认占位文案、注册 `@` 卡片引用序列化源、调试前缀命令与选区保护 |

### 1.4 插件二级注入通道（`ctx.tavernUi`）

内置插件（配图、命运之骰、剧情罗盘、有声书、舞台）与第三方插件通过 `features/plugin-extensions.js` 二次挂载到上述对话区：
- **楼层内**：`registerTurnView`（命运之骰检定卡、配图状态提示）、`registerTextMarker`（`image###...###` 行内插图）、`registerMediaRenderer` / `registerIllustrator`（插图、骰子胶囊）、`registerVariableReceiptSummary`（变量回执摘要）。
- **消息底部**：`registerMessageAction`。
- **输入区与顶栏**：`registerComposerTool`、`registerComposerSlot`、`registerComposerAction`、`registerHeaderTool`。

---

## 二、双轨分叉诊断：桌面端 vs 移动端能力差集

为快速落地 Thin Mobile Shell，仓库在 `tavern-plugin/src/ui/chat/` 与 `src/ui/mobile/` 新建了一套精简 TSX（`StoryTurnBody.tsx`、`CardHtmlFrame.tsx`、`CardRuntimePanels.tsx`、`Reader.tsx`、`TurnTools.tsx`），但桌面端尚未切过去。两套实现目前存在明显的能力差集：

| 能力维度 | 桌面端现状（旧 JS） | 移动端现状（精简 TSX） | 收口结论 |
| --- | --- | --- | --- |
| **楼层正文渲染** | 彩色 Markdown、对话气泡+头像+配音、自定义玩家气泡模板 | 简易 `renderBasicMarkdown`（仅段落/引用/图片），无气泡配音 | **必须合一**：升级 `StoryTurnBody.tsx` |
| **人物卡 HTML 沙箱** | `TavernMessageFrame`（完整 `st-compat`、`TavernHelper`、信任模式 inline fragment、高度自适应） | `CardHtmlFrame.tsx`（轻量 `srcDoc` + 基础 `TavernHelper` 子集，始终独立 iframe） | **必须合一**：统一 `CardHtmlFrame.tsx` 沙箱协议 |
| **HTML 异步流式交接** | `storyRowNeedsHtmlHandoff` 保留流式正文直到 iframe 就绪，防白屏闪烁 | 无交接过渡（结算后直接替换） | **下沉到共享层** |
| **长局按需挂载/延迟 HTML** | `IntersectionObserver` 上下 1.5 屏按需卸载 + 二分锚定 + 仅最近 3 层自动挂重型 HTML | 全量渲染已加载楼层，无 `deferHtml` | **下沉到共享层**（长局内存关键保障） |
| **思维链与工具调用** | `StoryTurnReasoningBox`（折叠/流式）+ `StoryToolCalls` | 暂缺 | **下沉到共享层** |
| **回复版本翻页 & 开场白** | `StoryReplyVersionNav`（`1/3` 切换）+ `StoryLegacyGreeting` | 暂缺 | **下沉到共享层** |
| **楼层可见性与过渡动画** | `StoryVisibilityIcon`、重生成/删除/恢复过渡态与骨架屏 | 仅基础 `aria-busy` 提示 | **下沉到共享层** |
| **楼层底部操作** | 重生成、编辑正文、回退到此轮、分叉、补配图、变量回执、更多菜单、插件 `messageAction` | `TurnTools.tsx` 仅支持最新一轮的候选项/编辑/重生成 | **合一为 `TurnActionBar.tsx`**，退役 `TurnTools.tsx` |
| **输入区 Dock 面板** | 候选项卡片、候选项/正文重生成引导、正文编辑、压缩状态条、报错横幅、批量删除、行动草稿、改卡联动 | 候选项/编辑/重生成塞在 `TurnTools` 的 `Sheet` 中，其余缺失 | **合一为 `ComposerDock.tsx`**，移动端自动走 `<Sheet>` |
| **压缩检查点节点** | `CompactionNodeView` / `ManualCompactionNodeView` 回插进故事流 | 暂缺 | **合一为 `CompactionNodes.tsx`** |
| **楼层刻度与上下文浮层** | `turn-rail.js`（846 行）+ `TavernContextWindowOverlay` | 暂缺 | **拆出 TSX 视图**，桌面全功能、手机按需提供轻量跳转 |
| **顶栏控制与回到最新** | `TavernHeaderItems`、沉浸模式、舞台切换、BGM、插件工具、`ChatJumpLatest` | `Reader.tsx` 手写一份“回到最新”按钮和舞台入口 | **合一为 `HeaderControls.tsx` + `ChatJumpLatest.tsx`** |
| **插件扩展槽** | `turnView` / `textMarker` / `mediaRenderer` / `illustrator` / `messageAction` / `composerTool` / `composerSlot` / `headerTool` | 仅接入 `turnView` / `mediaRenderer` / `variableReceiptSummaries` | **统一 `ChatPluginExtensions` 契约**，全端补齐 |

**核心结论**：完全不需要保留两套业务实现。**所有“画什么、怎么交互、调什么 RPC”全部收拢到 `tavern-plugin/src/ui/chat/` 作为唯一真相源**；桌面端和移动端只保留极薄的宿主适配壳。

---

## 三、目标架构：一套共享 `src/ui/chat/` + 两层极薄适配壳

```mermaid
flowchart TB
    subgraph Shared["全端共享对话层（唯一真相源，tavern-plugin/src/ui/chat/）"]
        UI["@dsh-tavern/ui<br/>Dialog / Sheet / Dropdown / IconButton / Alert / Tabs"]
        Adapter["ChatHostAdapter<br/>会话投影 · 滚动容器 · 草稿读写 · RPC · 插件注册表"]
        Body["StoryTurnBody.tsx + CardHtmlFrame.tsx<br/>正文 · 气泡配音 · HTML沙箱 · 思维链 · 版本翻页 · 插件槽"]
        Actions["TurnActionBar.tsx + CompactionNodes.tsx<br/>楼层操作 · 回退/分叉/补配图 · 回执 · 压缩节点"]
        Dock["ComposerDock.tsx + ChatJumpLatest.tsx<br/>候选项 · 重生成/编辑 · 压缩状态 · 批量删除 · 行动草稿"]
        Overlays["StoryFloorRail.tsx + ContextWindowOverlay.tsx + HeaderControls.tsx<br/>楼层刻度 · 上下文浮层 · 顶栏工具"]
        Body --> UI
        Actions --> UI
        Dock --> UI
        Overlays --> UI
        Body --> Adapter
        Actions --> Adapter
        Dock --> Adapter
        Overlays --> Adapter
    end

    subgraph Desktop["桌面端极薄壳（DSH 插件）"]
        DshSlot["host/chat-flow.js + 精简版 slots 注册<br/>对接 DSH chat.flow / input.dock / header / Lexical 输入框"]
        DshSlot --> Adapter
    end

    subgraph Mobile["移动端极薄壳（Thin Mobile Shell）"]
        MobShell["Reader.tsx + MobileShell.tsx<br/>100dvh 滚动容器 · 原生 Textarea · /api/remote.mux"]
        MobShell --> Adapter
    end
```

### 3.1 共享模块目录规划（`tavern-plugin/src/ui/chat/`）

| 文件 | 职责与替代对象 |
| --- | --- |
| `adapter.ts` | 定义 `ChatHostAdapter`、`ChatTurnRecord`、`ChatPluginExtensions`、`ChatComposerPort`（草稿读写/聚焦/提交），屏蔽 DSH Store 与 Mobile HTTP/WS 差异 |
| `StoryTurnBody.tsx` | 唯一楼层正文渲染器：整合彩色 Markdown、气泡配音、HTML 异步交接、`deferHtml`、思维链折叠、工具调用、开场白切换、回复版本翻页、玩家模板气泡与附件、全部插件行内/楼层槽 |
| `CardHtmlFrame.tsx` | 唯一人物卡 HTML/iframe 沙箱：合并桌面 `TavernMessageFrame` 完整 `st-compat` / `TavernHelper` 协议与移动端轻量框架；信任模式下支持安全的 inline fragment，同时保留 iframe 高度自适应、刷新与全屏放大 |
| `TurnActionBar.tsx` | 唯一楼层底部操作组：重生成、编辑正文、回退到此轮、分叉、补配图、变量回执弹窗、隐藏/调试标记、插件 `messageAction`。**替代桌面 `TurnActions` 及移动端 `TurnTools.tsx`** |
| `ComposerDock.tsx` | 唯一输入区上方交互宿主：整合候选项卡片、候选项/正文重生成引导、正文编辑、压缩状态条、被取代轮次报错、批量删除确认、玩家行动草稿、改卡联动控制与插件 `composerSlot`。宽屏按 Dock 内联展开，`<768px` 自动由 `@dsh-tavern/ui` 转为 `<Sheet>` |
| `CompactionNodes.tsx` | 唯一压缩检查点与压缩结果节点视图（替代 `play-controls.js` 中的旧节点渲染） |
| `StoryFloorRail.tsx` | 楼层跳转刻度列 TSX 视图 + 独立滚动计算 Hook（替代 `turn-rail.js` 的旧 DOM 拼接） |
| `ContextWindowOverlay.tsx` | 上下文窗口可视化浮层（替代 `play-controls.js` 借宿在顶栏的旧浮层） |
| `HeaderControls.tsx` & `ChatJumpLatest.tsx` | 顶栏酒馆工具组（沉浸模式、舞台按钮、BGM、只读子 Agent、插件顶栏工具）与“回到最新”悬浮按钮 |

### 3.2 桌面端槽位收敛（从碎片化回归整洁）

改造后，桌面端原本在 `conversation.input.dock` 零散注册的 **9 个槽位**可以按职责收敛为 **3 个清晰挂载点**（保持 `order` 顺序与插件兼容）：
1. **无界面生命周期宿主**（1 个）：合并 `TavernReplyObserver` + 后台状态同步，不再拆碎；
2. **舞台演出外壳**（1 个）：`CardStageHost` + `GalStageHost`（豁免内容域）；
3. **统一交互 Dock**（1 个）：`<ComposerDock />` 内部统一编排候选项、重生成/编辑、压缩状态、报错横幅、批量删除、行动草稿与插件 `composerSlot`（彻底消除多槽位之间的间距错乱、重复订阅与手机折叠按钮补丁）。

### 3.3 明确不硬改 TSX 的边界（保持极薄胶水）

以下模块属于 DSH 宿主适配或豁免内容域，**保留极薄 JS/TS 胶水，不强行重写**：
- **宿主槽位包装与屏蔽**：`host/chat-flow.js`（包裹 `conversation.chat.flow`）、`priority: -1` 返回 `null` 屏蔽宿主原生顶栏按钮、`view-tabs.js` 对宿主标签 DOM 的排序监听。
- **纯行为无界面钩子**：`TavernSendLongPress`（长按发送键监听）、`inputTriggers` 的 `@` 卡片引用 codec、`composer-selection-guard.js`（选区守卫）、`TavernScriptRuntime`（脚本生命周期宿主）。
- **豁免内容域**：人物卡作者 HTML/iframe 内部样式与脚本、舞台引擎 `dsh-tavern-stage`、仿真手机内部视图（`mods/phone/view/`）。

---

## 四、关键技术难点与工程红线

1. **长局性能与虚拟化红线（严禁回退）**
   - 必须保留 `story-transcript-list.js` 已验证的 **`IntersectionObserver` 上下 1.5 屏按需挂载/卸载**、`ResizeObserver` 实测高度缓存、以及滚动条非跟尾态的**二分查找锚定**（避免大卡 100+ 楼层撑爆内存或跳动）。
   - 必须保留 `deferHtml`（默认仅最近 3 层自动挂载重型人物卡 HTML，更早楼层按需点击展开）和 `React.memo` 隔离（输入草稿变更不得触发历史楼层或插件重渲染）。
2. **HTML 沙箱兼容性（`TavernMessageFrame` → `CardHtmlFrame`）**
   - 桌面端老卡重度依赖 `st-compat` 完整桥接（`TavernHelper` 读写变量/世界书/事件、斜杠命令、媒体租约与信任模式 inline 渲染）。合拢时**以桌面端协议为超集**，不能用移动端精简版覆盖桌面端导致老卡失效。
3. **严禁混用 `dsh.primitives` 与 `dsh.legacy`**
   - 遵守[视图层重写手册](./UI-REWRITE-PLAYBOOK.md)铁律：不要在同一按钮或面板上同时套用组件库样式与旧 `tavern.css` 显隐规则（如 `font-size: 0` / `display: none`）。每迁完一个区块（如 `TurnActionBar`、`ComposerDock`），同步删除对应的旧 CSS 规则并在亮/暗色与三套主题下实测。
4. **保留测试与 ST 兼容 DOM 契约**
   - 现有测试与外部脚本依赖一批关键 DOM 属性，迁入 TSX 时必须原样保留：
     - 故事流与刻度尺：`data-story-row`、`data-row-key`、`data-floor`、`data-chat-anchor-key`、`data-story-transition`、`data-index`
     - ST 兼容标记：`mes`、`mesid`、`is_user`、`mes_text`
     - 宿主交互锚点：`[data-conversation-scroll]`、`[data-composer-input]`、`data-dsh-send-session`
5. **后端与 RPC 零改动**
   - 本方案严格限定在前端视图与适配层，不修改任何后端存储、RPC 契约（`getStoryTranscript`、`getBodyEdit`、`saveBodyEdit`、`regenBody`、`getChoices`、`/compact` 等）或 `dsh-tavern-remote` 协议。

---

## 五、分阶段落地路线（小步交付、每步可回退）

### Phase 1 · 输入区 Dock、楼层操作与压缩节点统一（先立标杆、收益最快）
- **新建/升级**：`src/ui/chat/adapter.ts`、`TurnActionBar.tsx`、`ComposerDock.tsx`、`CompactionNodes.tsx`（吸收并扩充现有 `PlayInteractionPanels.tsx`）。
- **桌面接入**：`play-controls.js`、`message-deletion.js`、`assistant-renderer.js` 中的楼层按钮与输入区 Dock 面板切换为挂载共享 TSX，并将零散 `input.dock` 槽位收敛。
- **移动接入**：`Reader.tsx` 改用共享 `TurnActionBar` + `ComposerDock`，**整文件退役 `src/ui/mobile/TurnTools.tsx`**，移动端顺带获得历史楼层回退/分叉/补配图、批量删除与完整候选项卡片。
- **同步清理**：删除 `tavern.css` / `theme.css` 中对应的 Dock、候选项、压缩状态条与楼层按钮旧规则。

### Phase 2 · 顶栏工具、楼层刻度列与浮层统一
- **新建**：`HeaderControls.tsx`、`StoryFloorRail.tsx`、`ContextWindowOverlay.tsx`、`ChatJumpLatest.tsx`。
- **桌面接入**：替换 `turn-rail.js` 的 DOM 拼装与 `play-controls.js` 中的顶栏按钮/回到最新/上下文浮层，保留滚动几何计算和 `view-tabs.js` 宿主排序胶水。
- **移动接入**：`Reader.tsx` 复用 `ChatJumpLatest.tsx`，并按需接入轻量楼层跳转入口。
- **同步清理**：移除 `turn-rail.js` 旧渲染代码与对应旧 CSS。

### Phase 3 · 楼层正文与 HTML 沙箱合拢（彻底消除双轨正文）
- **升级**：以桌面端完整能力升级 `StoryTurnBody.tsx` 与 `CardHtmlFrame.tsx`（补齐彩色 Markdown、气泡配音、HTML 异步交接、`deferHtml`、思维链、工具调用、回复版本翻页、开场白切换、完整 `st-compat` 桥接与全量 `ChatPluginExtensions`）。
- **桌面接入**：`story-transcript-list.js` 的 `StoryTranscriptRow` 改为薄壳调用共享 `<StoryTurnBody />`（保留 `createTavernStoryRowWindow` 虚拟化与宿主 `conversation.chat.flow` 适配）；`assistant-renderer.js` 的原生回退节点同样复用共享正文与回执组件。
- **移动接入**：`Reader.tsx` 直接享受全部升级后的正文能力，并复用相同的按需卸载 / `deferHtml` 策略保护手机长局内存。

### Phase 4 · 旧 JS 瘦身与 CSS 基线收紧
- 拆除 `play-controls.js`、`story-transcript-list.js`、`assistant-renderer.js`、`turn-rail.js` 中已无引用的旧视图分支。
- 系统清理 `tavern.css` 与 `theme.css` 中失效的对话流/楼层/Dock 选择器，更新 `config/ui-architecture-baseline.json`（进一步压低 `!important` 与硬编码颜色基线）。
- 桌面端 `npm run sync:desktop` + 重启实窗验收，移动端重跑三主题矩阵与 Android APK 回归。

---

## 六、验收标准与回归测试矩阵

每个 Phase 提交前必须通过以下门禁，不得跳过：

1. **构建与静态守卫**（酒馆根目录）：
   - `npm run check:ui`、`npm run build:client`、`npm run check:client`
   - `node bin/test-tavern.mjs tests/ui-architecture-guard.test.mjs`
   - 新建/重写的 `src/ui/chat/*.tsx` 遵守[重写手册第 5 节](./UI-REWRITE-PLAYBOOK.md#5-单页重写标准-sop给后续-agent-的执行流程)历史样式门禁（零旧 `dsh-tavern-*` / `fork-*` 布局类、零废弃按钮变体、零外观内联 `style`）。
2. **核心自动化回归**（按 Phase 覆盖对应测试组）：
   - 对话流与投影：`tests/story-transcript-flow.test.mjs`、`tests/story-transcript-list.test.mjs`、`tests/story-transcript-reader.test.mjs`、`tests/chat-reasoning-fold.test.mjs`、`tests/mvu-receipt-display.test.mjs`
   - 交互与候选项：`tests/play-interaction-panels.test.mjs`、`tests/candidate-submit-browser.test.mjs`、`tests/batch-chat-deletion.test.mjs`、`tests/rollback-turn-projection.test.mjs`、`tests/superseded-turn-errors.test.mjs`
   - 楼层刻度与压缩：`tests/host-turn-rail.test.mjs`、`tests/host-turn-rail-native.test.mjs`、`tests/story-compaction-retention-native.test.mjs`
   - 移动端与三主题矩阵：`tests/mobile-shell-browser.test.mjs`、`tests/mobile-shell-standalone.test.mjs`、`tests/mobile-frame-and-retention-perf.test.mjs`
3. **双端实测与视觉核对**：
   - 桌面端（DSH 实窗）与移动端（独立 Mobile Shell + Android WebView）在同一局会话中交叉验证：三套内置主题（默认/纸张/暗色）无错色溢出、120+ 楼层与重型 HTML 卡滚动流畅、输入草稿不触发历史楼层重渲染、内置 5 插件 + 配图 + 语音 + 舞台在对话流中挂载正常。
