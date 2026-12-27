# 左侧会话目录统一化方案（Session Directory）

> 当前构建、包版本与验收范围见[路线图](./ROADMAP.md)。下文的分阶段进度与待办保留为历史记录。

> **定位**：配套[独立轻量移动壳方案](./THIN-MOBILE-SHELL-PLAN.md)的专项架构文档。针对左侧对话目录长期处于“桌面旧 `sidebar.js` + 宿主/移动外挂 + Android DOM 扒皮”三层叠加，且与 Mobile Shell 新建的 `History.tsx` 出现双轨分叉的问题，提出**一套全端共享 `SessionDirectory` + 各端极薄适配壳**的治本方案。

---

## 1. 现状诊断：为什么左侧目录现在“不是个事”？

前几波前端统一化（Wave 0–3、Wave A–F）已经将右侧工作台、全局/本局设置、弹窗和 5 个内置插件前端迁入 `tavern-plugin/src/ui/**/*.tsx` 并接入 `@dsh-tavern/ui`。但**左侧会话目录**仍停留在多套体系叠罗汉的状态：

| 层级 | 现状实现 | 核心问题 |
| --- | --- | --- |
| **桌面内容层** | `tavern-plugin/src/client/features/sidebar.js`（3,177 行旧 JS + `tavern.css`） | 尚未进入 `src/ui/` 与 `@dsh-tavern/ui`，仍手写 `.dsh-tavern-sidebar` / `.dsh-tavern-side-row` 与 `packUi` 菜单，视觉与代码都与右侧工作台割裂 |
| **宿主与移动抽屉层** | 桌面靠 DSH 左栏 + `dsh-better-sidebar`（维护 6 个版本 patch）；手机靠 `dsh-pocket` / `dsh-web-mobile` 硬改抽屉 + `sidebar-start.js` DOM 补丁 | 外壳行为分散在多个补丁包里，依赖混淆 DOM 与全局 CSS 覆写 |
| **Android 镜像层** | `tavern-plugin/src/client/modules/native-session-drawer.js` | 直接从 WebView 的 `.dsh-tavern-sidebar` DOM 扒取分组、标题、预览、canvas 解析主题色，传给 Android 画原生抽屉，点击再反调 `node.click()`，与旧 DOM 类名强耦合 |
| **Mobile Shell 新雏形** | `tavern-plugin/src/ui/mobile/History.tsx` | 已开始用 `@dsh-tavern/ui` 独立重写会话列表（加载预览、归档、重命名、批量删除），但只服务于 Mobile Shell |

**如果不收敛的后果**：很快会演变成 **“桌面旧 `sidebar.js` 一套 + Mobile Shell `History.tsx` 一套 + Android DOM 扒皮一套”** 三头维护。以后每加一个搜索、置顶、分组筛选或插件模式标签，都要改两到三处。

---

## 2. 目标架构：一份共享目录 + 各端极薄外壳

核心思路与右侧工作台完全一致：**把“目录业务与视图”彻底抽离成端无关的共享组件，桌面与移动端只保留极薄的外壳与数据适配器。**

```mermaid
flowchart TB
    subgraph Shared["全端共享目录层（唯一真相源，tavern-plugin/src/ui/directory/）"]
        UI["@dsh-tavern/ui<br/>List / ListItem / Segmented / Toolbar / SelectionBar / Dialog"]
        Dir["SessionDirectory.tsx<br/>模式切换 · 搜索 · 人物卡分组 · 归档 · 摘要 · 新建 · 批量管理"]
        Adapter["SessionDirectoryAdapter（统一数据与动作接口）"]
        Dir --> UI
        Dir --> Adapter
    end

    subgraph Desktop["桌面端（DSH 左栏薄壳）"]
        DshSlot["sidebar.js 退化为薄适配器<br/>桥接 useSessions / useWorkspaces / useSessionStatus"]
        DshSlot --> Adapter
        DshSlot --> Dir
    end

    subgraph Mobile["Mobile Shell（手机浏览器 & Android APK）"]
        Drawer["原生左侧抽屉（100dvh + React 状态）<br/>桥接 MobileAdapter（HTTP / WS）"]
        Drawer --> Adapter
        Drawer --> Dir
    end
```

### 2.1 共享层职责（唯一真相源）

在 `tavern-plugin/src/ui/directory/`（与 `settings/`、`workbenches/` 平级）建立共享目录模块：

1. **`SessionDirectoryAdapter`（数据与动作契约）**：
   - 屏蔽桌面端 DSH Store（`useSessions` / `useWorkspaces` / `useSessionStatus`）与 Mobile Shell（HTTP RPC + `/api/remote.mux`）的底层来源差异。
   - 统一提供只读状态：`sessions`、`currentSessionId`、`generatingIds`、`archivedIds`、`pinnedIds`、`modeTabs`（游玩 / 改卡 / 插件扩展模式）、`sortOrder`（最近回复优先等）、`previews`（按需分批加载）。
   - 统一提供命令回调：`onSelectSession`、`onNewSession`（支持指定人物卡或打开选卡器）、`onRename`、`onToggleArchive`、`onDelete` / `onBatchDelete`、`onOpenHistoryManager`、`onSwitchMode`。
2. **`SessionDirectory.tsx`（纯 `@dsh-tavern/ui` 视图）**：
   - 严格遵循[设计原则](./DESIGN-PRINCIPLES.md)（DSH 0.3.0 单色极简风、`@container` 自适应）：
     - 顶部：模式切换（`<Segmented>`）+ 主新建入口 + 搜索/筛选工具栏（`<Toolbar>` + `<SearchInput>`）。
     - 列表区：按人物卡分组的可折叠区 + 无行间分割线 `<List>` / `<ListItem>`（包含生成中指示、可选摘要展开、行尾 `⋯` `<Dropdown>` 操作菜单）+ 归档折叠区。
     - 批量管理态：顶部/底部挂载标准 `<SelectionBar>`，勾选框按设计规范与 `<ListItem>` 并排（不放进 `leading`）。
     - 弹窗与空态：重命名/删除确认统一走 `<Dialog>` / `<ConfirmDialog>`，无数据或无匹配走 `<EmptyState>`。
   - **铁律**：组件内 **0 处直接访问 DSH 私有 DOM**，不判断“桌面还是手机”，窄度排版全部由容器查询驱动。

### 2.2 各端薄壳职责划分

| 端 | 外壳只负责什么 | 不再负责什么 |
| --- | --- | --- |
| **桌面端（DSH 左栏）** | 将 DSH 宿主 store 适配为 `SessionDirectoryAdapter`；处理桌面特有联动（如切会话自动展开右栏状态面板、右键菜单停靠） | 不再维护 2,000+ 行旧目录 DOM 与 `.dsh-tavern-side-*` 样式 |
| **Mobile Shell（Pocket 分享 & APK）** | 提供原生左侧抽屉容器（滑出/遮罩/返回键关闭）；选完会话后自动收起抽屉；将 `MobileAdapter` 适配为 `SessionDirectoryAdapter` | 不再单独维护一套缩水版 `History.tsx` 视图与分组/归档逻辑 |

### 2.3 Android 原生抽屉（`native-session-drawer.js`）的处理策略

过去之所以用 `native-session-drawer.js` 从 DOM 扒数据画 Android 原生抽屉，是因为旧方案在 WebView 里硬掰 DSH 左栏卡顿且手势冲突。切到 Mobile Shell + `<SessionDirectory />` 后，有两种取舍：

- **方案 A（推荐）：直接退役 Android 原生抽屉**
  - Mobile Shell 的原生 React 抽屉（`100dvh` + `safe-area` + 零 `MutationObserver`）在 WebView 内本身已足够流畅。
  - Android APK 与手机浏览器 100% 共用同一套 Web 抽屉，彻底删除 `native-session-drawer.js` 及 Android 端重复维护的原生抽屉 UI。
- **方案 B（仅当明确需要保留原生抽屉手感时）：改为结构化数据订阅**
  - **严禁继续从 `.dsh-tavern-sidebar` DOM 扒皮或触发 `node.click()`**。
  - 直接从 `SessionDirectoryAdapter` 导出干净的 JSON 快照推给 Android 原生层，原生层点击后调用显式命令回调（如 `selectSession(id)`、`toggleGroup(key)`）。

---

## 3. 分阶段落地路线（先立新、再并桌、后清旧）

整个迁移过程**不改动后端 RPC 与存储格式**，每一步都可独立验收与回退：

1. **Phase 1 · 冻结共享契约，收拢 Mobile Shell 的 `History.tsx`**
   - 在 `tavern-plugin/src/ui/directory/` 定义 `SessionDirectoryAdapter` 与 `SessionDirectory.tsx`。
   - 将当前 `src/ui/mobile/History.tsx` 已实现的预览分批加载、归档、重命名、批量删除逻辑合并进来，补齐人物卡分组、搜索、排序偏好与模式切换。
   - 在 Mobile Shell 独立入口（`/api/dsh-tavern/client-assets/mobile/index.html`）的左侧抽屉完成接入与窄屏回归测试。
2. **Phase 2 · 桌面端 `sidebar.js` 接入同一份 `SessionDirectory`**
   - 为 DSH 桌面端编写薄适配器，将 `features/sidebar.js` 的目录渲染替换为 `<SessionDirectory />`。
   - 保留 `dsh-better-sidebar` 桌面容器兼容与原有会话切换/自动开栏联动；同步清理 `sidebar.js` 内的旧目录 DOM 与 `tavern.css` 中对应的 `.dsh-tavern-side-*` 失效样式。
   - 实窗比对桌面左栏（~260px 宽）亮/暗色视觉，确保与右侧工作台完全对齐。
3. **Phase 3 · 退场 Android DOM 扒皮与旧抽屉补丁**
   - 随 Thin Mobile Shell 切换为移动端默认入口，按第 2.3 节决策下线 `native-session-drawer.js`（推荐直接退役原生抽屉）。
   - 清理 `sidebar-start.js` 与 `mobile-layout.js` 中针对旧左栏抽屉的 DOM 嗅探与补丁代码。

---

## 4. 关键边界与验收红线

- **后端零改动**：继续复用现有 `getTavernSettings`、`loadSessionPreviews` 与会话/工作区 RPC，确保桌面端与移动端打开同一局会话 100% 互通。
- **不与桌面 `dsh-better-sidebar` 强绑定改造**：Phase 1–2 不需要同步推翻桌面端 `dsh-better-sidebar` 补丁，先让酒馆自己的目录视图与数据层独立出来，降低耦合风险。
- **双端窄度实测**：桌面左栏常见宽度约 `240–280px`，手机抽屉约 `280–320px`，验收必须同时覆盖亮/暗色、长会话标题截断、长摘要展开、批量勾选与空态，严格遵守[视图层重写手册](./UI-REWRITE-PLAYBOOK.md)中的 15 条红线。
