# DSH Tavern 前端统一化与 Mobile Shell 总路线图（Roadmap）

> **盘点基线（2026-12-27）**：
> - 组件库 `dsh-tavern-ui-dumi`：`main`（`@dsh-tavern/ui@0.2.0`）
> - 酒馆主仓库 `dsh-tavern`：`feat/unified-ui-wave3 @ 5229e6de`（已合并 `origin/main` `ec0cd0f4`，未合回 `main`、未 push）
>
> **终极目标**：一套共享前端业务 + 统一 `@dsh-tavern/ui`，桌面端稳稳跑在 DSH 插件里、移动端跑在干净的 Thin Mobile Shell 里，功能 **100% 对齐、零重复维护**，彻底退场 `dsh-web-mobile` / `mobile-layout.js` / 旧 CSS 补丁，最终具备一套 `--dsh-ui-*` Token 全端换肤能力。

---

## 一、已完成（稳定底座）

| 模块 | 关键提交 / 产物 | 说明 |
| --- | --- | --- |
| **独立组件库 `@dsh-tavern/ui@0.2.0`** | `dsh-tavern-ui-dumi/kit/` | 零上游 DSH 私有依赖，对齐 DSH 0.3.0 单色极简风，自带 `@container` 自适应、`<768px` 自动 Bottom Sheet、`OverlayStack` 与 `--dsh-ui-*` Token |
| **旧皮肤清理与 CSS 颜色 Token 化** | `6c8ae0ad` | 移除 `paper.css`，将 `tavern.css` / `theme.css` 历史颜色收口到 `--dsh-ui-*`，收紧架构审计基线 |
| **侧栏工作台、设置页与弹窗 UI 统一** | Wave 0–3、Wave A–F（含 `7b15d1d5`） | 人物卡、世界书、预设、正则、Skill/Guide、人设、剧本、导入导出、酒馆状态、改卡记忆、全局/本局/Mod 设置、弹窗、素材包公共原语及 5 个内置插件前端已对齐 `@dsh-tavern/ui` |
| **对话流 Dock 与候选项 TSX 化** | `f44eeca7` | 聊天 Dock、候选项卡片与正文编辑迁入 TSX，清理 403 条死样式 |
| **左侧会话目录全端共享 & Android 抽屉退役** | `5229e6de` | 落地共享 `src/ui/directory/SessionDirectory.tsx` + `MobileDirectory.tsx`，桌面与 Mobile Shell 共用一套目录；整包退役 Android 原生抽屉与 `native-session-drawer.js`（净减 3,576 行） |
| **Mobile Shell 独立入口 MVP** | `16e13043` → `c62ca902` | 落地 `/api/dsh-tavern/client-assets/mobile/index.html` 独立静态入口，直连 `/api/remote.mux` 开局/续玩，已挂入共享目录、设置、资源库与 5 个内置插件面板，保留一键回退完整界面开关 |

---

## 二、做到一半 / 待收口（半成品或双轨状态）

| 模块 | 当前状态 | 差什么收口 |
| --- | --- | --- |
| **设置与工作台控制器解耦（脱离旧 `.js` 闭包）** | 视图大多已是 TSX，但状态管理与 RPC 读写仍留在 `features/settings.js`、`modules/global-settings.js`、`features/vertex-region.js` 等旧 `.js` 里；`mobile-workbenches.js` 目前靠 `// @include` 二次打包进 `mobile/app.js`，且 `tavernSessionSignals = null` | 将插进 DSH 设置的酒馆本体模块（全局设置、上下文压缩、酒馆插件管理、关于、决策模型、提供商路由、Vertex 地区）和核心工作台抽为**自包含 TSX**（只吃 `TavernClientBridge`），去掉 `mobile-workbenches.js` 的旧闭包二次打包，打通实时信号订阅 |
| **对话流渲染双轨（`story-transcript-list.js` vs `Reader.tsx`）** | 桌面端由 `story-transcript-list.js`（旧 JS）接管 `conversation.chat.flow`；Mobile Shell 的 `src/ui/mobile/Reader.tsx` 目前只支持纯文本块与基础工具行 | 将楼层正文、卡片自定义 HTML 隔离槽、配图/音频标记、完整楼层交互抽成共享渲染核心，双端共用，消除双轨维护 |
| **素材包工作台子页** | 公共原语（`AssetPackPrimitives.tsx`、`asset-pack-widgets`）已统一，但 10+ 个具体 `asset-pack-*.js` 子页仍在旧 JS 中；Mobile Shell 中 `packClient` / `StagePackView` 还是占位提示 | 按需将高频素材包子页迁入 `src/ui/`，并打通 Mobile Shell 的素材包客户端加载 |
| **真实环境验收** | 模拟宿主、单元与 E2E 测试覆盖较全 | 补齐真实桌面 DSH 实窗复核、Pocket 分享鉴权与断线重连、iOS Safari 软键盘、Android APK 真机走查 |

---

## 三、目前还没做的（核心待办）

1. **Mobile Shell 补齐原属 DSH 宿主的设置页（实现配置 100% 对齐桌面）**
   - **模型提供商 & API Key 管理页**（直接调 DSH 后端现成模型接口，并在提供商卡片内嵌入自包含的 `ProviderRouting`、`VertexRegion` 和 `DecisionModels`）。
   - **宿主通用偏好**（明暗主题、语言、Pocket / 远程连接与登录状态）。
2. **舞台卡接入 Mobile Shell（`dsh-tavern-stage`）**
   - 抽离 `stage-session-binding.js` 对桌面 `ctx.sessions` 的依赖，替换 `mobile-workbenches.js` 中的 `StageClientWait` 占位，**直接复用原包 `dsh-tavern-stage`**，不重写舞台引擎。
3. **人物卡互动沙箱与常驻运行时**
   - 解耦 `widget-sandbox.js`、常驻状态栏 iframe（替换 `TavernPersistentStatusRuntime = () => null`）、仿真手机（替换 `TavernCardAppDock = () => null`）与 Slash 命令执行桥，配合服务端卡片运行器（`DSH_TAVERN_SERVER_SCRIPTS`）完整支持复杂互动卡。
4. **轻量 `tavernUi` 插件宿主 & 配套子包接入**
   - 补齐 `mobile-workbenches.js` 里目前为空的 `tavernUiExtensions`（`startGroups`、楼层视图 `registerTurnView`、正文标记 `registerTextMarker`、媒体渲染 `registerMediaRenderer`、设置页），让配图（`dsh-tavern-image-bundled`）、语音（`dsh-tavern-tts`）、STcontext 及第三方插件无需写手机专用版即可挂载。
5. **统一 `PlatformBridge`（媒体 / 音频 / 文件 / Android 原生桥）**
   - 收口远程媒体租约（防 `localhost` 地址泄露）、TTS/BGM 移动端自动播放与后台处理、人物卡/世界书/ZIP/画廊导入导出，以及 Android 原生返回键退栈、系统文件选择、下载分享与触感。
6. **切换默认入口 & 退场旧外挂**
   - Pocket 手机访问（只留代理与扫码认证，零 UI 注入）与 Android APK 默认入口切至 Thin Mobile Shell（保留紧急回退开关一版）。
   - 稳定后整包下线 `dsh-web-mobile`（1.4 万行）与 `mobile-layout.js`（659 行），清理残留宿主覆写 CSS。
7. **P4 统一主题系统（终态）**
   - 待对话流与残留旧 CSS 彻底清零后，基于 `--dsh-ui-*` 语义 Token 重建新一代双端统一主题/皮肤系统（零 `!important`、桌面与手机同步生效）。
8. **主线合并与发布收口**
   - 全量回归与真机验收通过后，经确认将 `feat/unified-ui-wave3` 合并回 `main` 并发布。

---

## 四、推荐推进顺序（按依赖与收益分步走）

```mermaid
flowchart LR
    S1["Step 1<br/>现状实机验收<br/>(5229e6de 桌面+移动试用)"]
    S2["Step 2<br/>自包含设置 TSX<br/>+ 补齐模型/API Key 页"]
    S3["Step 3<br/>完整游玩能力<br/>对话流共享 · 互动沙箱<br/>舞台卡 · tavernUi宿主"]
    S4["Step 4<br/>PlatformBridge 收口<br/>切默认入口<br/>退场 dsh-web-mobile"]
    S5["Step 5<br/>P4 统一主题<br/>合并 main 发布"]
    S1 --> S2 --> S3 --> S4 --> S5
```

1. **Step 1 · 先稳住现有成果**：对当前 `5229e6de` 做一次真实桌面 DSH + Mobile Shell 试用入口（含 Pocket 分享与 Android APK）的摸底验收，修掉明显回归。
2. **Step 2 · 配置能力 100% 对齐**：把插进 DSH 设置的酒馆本体模块抽成自包含 TSX，并在 Mobile Shell 补上「模型提供商 / API Key 管理」与通用设置，让没有电脑的手机玩家也能独立完成全部配置。
3. **Step 3 · 游玩体验 100% 对齐**：按「普通对话流共享（含 HTML/iframe）→ 互动沙箱/常驻状态栏 → 舞台卡 `dsh-tavern-stage` 复用 → `tavernUi` 插件宿主（配图/语音/第三方）」的顺序逐块替换占位。
4. **Step 4 · 切壳与减负**：收口 `PlatformBridge`（Android 返回/文件/音频 + Pocket 鉴权重连）→ 切默认入口 → 下线 `dsh-web-mobile` 与 `mobile-layout.js`。
5. **Step 5 · 终态收官**：基于纯 `--dsh-ui-*` Token 落地 P4 统一主题系统，全量验收后合入 `main`。

---

## 关联文档

- 设计与重写规范：[DESIGN-PRINCIPLES.md](./DESIGN-PRINCIPLES.md) · [UI-REWRITE-PLAYBOOK.md](./UI-REWRITE-PLAYBOOK.md)
- 移动壳与目录专项：[THIN-MOBILE-SHELL-PLAN.md](./THIN-MOBILE-SHELL-PLAN.md) · [SESSION-DIRECTORY-PLAN.md](./SESSION-DIRECTORY-PLAN.md)
- 构建验证与交接细节：[HANDOFF.md](./HANDOFF.md)
