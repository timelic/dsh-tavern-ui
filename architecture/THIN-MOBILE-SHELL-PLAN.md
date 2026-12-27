# DSH Tavern 独立轻量移动壳方案（Thin Mobile Shell）

> 当前构建、包版本与验收范围见[路线图](./ROADMAP.md)。下文的分阶段进度与待办保留为历史记录。

> **定位**：治本级架构演进提案。针对“移动端适配长期依赖 1.4 万行外挂补丁、876 个 `!important` 与 12 个 `MutationObserver`”的结构性难题，提出**桌面端继续寄生 DSH、移动端切换为独立轻量 Shell、全端 100% 共享 `src/ui/**/*.tsx` 业务页面**的分层方案。

---

## 1. 为什么当前移动端适配这么难？

核心根因只有一句话：**酒馆现在不是在“写一个手机端网页”，而是在“给一个为桌面 Electron 写死的第三方 App（DSH）做运行时外挂手术”。**

| 痛点层级 | 现状实测 | 后果 |
| --- | --- | --- |
| **宿主 DOM 归 DSH 管** | `dsh-web-mobile`（~1.4 万行 TS，**582 `!important`**，12 个 `MutationObserver`）+ `tavern.css` 宿主覆写（**294 `!important`**） | 无法改 DSH 源码，只能靠 `[class*="_frame"]` 等模糊选择器强行劫持三栏布局；DSH 每次小版本升级都可能破坏布局 |
| **三端软键盘与视口割裂** | `mobile-layout.js`（659 行）同时兜底 iOS Safari、Android Chrome、Android WebView | `100vh` / `innerHeight` / `visualViewport` / `VirtualKeyboard` 行为不统一，且必须迁就 DSH 宿主外壳的 sticky/scroll 容器 |
| **多套移动壳历史冲突** | 桌面分享走 `dsh-pocket`，APK / 移动模式走 `dsh-web-mobile` | 两套壳曾互相抢 `[aria-modal]`、导航栏与断点 |
| **旧业务页不自适应** | 早期 300+ JS 文件按桌面宽屏硬写 | **此项已通过 `@dsh-tavern/ui`（`@container` + 自动 Bottom Sheet）基本解决** |

---

## 2. 为什么现在终于具备治本条件？

过去做不了独立移动壳，是因为业务代码全写在 DSH 混淆 DOM 与旧闭包里；现在前端统一化（Wave 0–3 + Wave A–F）已经打通了关键前提，但仍有一项必须补齐的工程解耦：

1. **业务视图已解耦**：全局/本局/Mod 设置、人物卡、世界书、预设、正则、Skill/Guide、人设、剧本、导入导出、酒馆状态、改卡记忆及 5 个内置插件工作台，其视图均已迁入 `tavern-plugin/src/ui/**/*.tsx` 并消费 `@dsh-tavern/ui`（`@container` + Bottom Sheet + 语义 Token），**不再直接操作 DSH 宿主 DOM**。
2. **后端通信已独立**：酒馆 RPC、WS、`dsh-tavern-remote` 会话信号快照/断线恢复、文件与媒体租约投影均已有独立通道（桌面分享走 Pocket 代理，APK 走 `embedded-proxy.mjs`）。
3. **关键解耦动作：控制器脱离 `client.js` 大闭包（自包含 TSX）**：
   - 目前不少模块的**纯视图**已在 `src/ui/**/*.tsx`，但**状态管理与 RPC 读写**仍粘在 `src/client/features/*.js` / `modules/*.js` 的大闭包里（例如 `features/settings.js`、`modules/global-settings.js`、`features/vertex-region.js`、`features/sidebar.js`）。
   - 独立打包的 Mobile Shell 脱离 `client.js` 大闭包，无法直接 `import` 旧 `.js` 控制器。
   - **解法**：将这些模块（先从插进 DSH 设置的酒馆本体模块和左侧会话目录入手，再按需扩展到右侧工作台）连同 state、RPC 读写、校验与失败重试一起抽成**自包含 TSX 组件**，仅依赖轻量 `TavernClientBridge`（`{ rpc, t, confirm, toast }` 等）。桌面端在 `main.js` 注册 DSH slot 时直接挂载同一份组件并清理旧胶水 `.js`，Mobile Shell 直接 `import` 即可零重复复用。

---

## 3. 目标架构：一套业务，两套最顺手的壳

```mermaid
flowchart TB
    subgraph Shared["全端共享层（100% 复用，零端专属代码）"]
        UI["@dsh-tavern/ui<br/>@container + Bottom Sheet + --dsh-ui-*"]
        Pages["tavern-plugin/src/ui/**/*.tsx<br/>全部设置 / 工作台 / 弹窗 / Dock / 候选项"]
        Bridge["TavernClientBridge<br/>RPC / WS / Remote 信号 / i18n / 媒体租约"]
        Pages --> UI
        Pages --> Bridge
    end

    subgraph Desktop["桌面端（保持现状）"]
        DSH["DSH Electron 宿主插件<br/>享受宿主生态与宽屏多栏"]
    end

    subgraph Mobile["移动端（新：Thin Mobile Shell，~2,000 行）"]
        Shell["原生单栏框架 + 左右抽屉<br/>100dvh + safe-area<br/>0 !important / 0 MutationObserver"]
        Chat["原生消息流 + 舞台/HTML 隔离槽"]
        Composer["原生吸底输入框 + Dock + 候选项 Sheet"]
        Shell --- Chat
        Shell --- Composer
    end

    DSH --> Pages
    Shell --> Pages
    Android["Android APK WebView"] --> Shell
    Pocket["手机浏览器（Pocket 分享/远程登录）"] --> Shell
```

### 3.1 目标能力边界：移动端 100% 对齐桌面端功能

移动端（尤其是没有电脑的 Android APK 独立用户）不做“缩水残废版”，目标是**桌面端有的酒馆能力，移动端全部具备**，同时把重复实现降到最低：

- **全端 100% 复用、零重复开发（~90%）**：
  - 全部右侧工作台（人物卡、世界书、预设、正则、Skill/Guide、人设、剧本、导入导出、状态、改卡记忆、内置插件）。
  - 全部酒馆自有设置（原挂在 DSH `settings.section` / `settings.models.*` 的全局设置、上下文压缩、酒馆插件管理、关于、决策模型、提供商路由、Vertex 地区，抽成自包含 TSX 后由桌面 DSH 设置弹窗与 Mobile Shell 设置页共用；语音/配图等独立子包后续按同一模式接入）。
  - 左侧会话目录（按[左侧会话目录统一化方案](./SESSION-DIRECTORY-PLAN.md)抽为共享 `SessionDirectory.tsx`，桌面左栏与 Mobile Shell 左侧抽屉共用）。
- **Thin Mobile Shell 自身只需补齐 5 块薄壳与原属 DSH 宿主的能力（~10%）**：

总规模预计控制在 **2,000–3,000 行 TSX**（对比当前 1.4 万行 `dsh-web-mobile` + 659 行 `mobile-layout.js` + 294 个宿主覆写 `!important`）：

1. **AppFrame & Drawers（原生单栏框架与抽屉）**
   - 根容器直接使用现代 CSS `height: 100dvh` + `env(safe-area-inset-*)` + 标准 Flex 列布局（顶栏 / 中间滚动画布 / 底部输入区），彻底告别 `position: fixed` 抢视口与 450ms `requestAnimationFrame` 键盘追帧。
   - 左侧会话列表抽屉、右侧酒馆工作台抽屉均由原生 React 状态与手势驱动，**零 `MutationObserver`**、**零 `!important`**。其中左侧会话目录不另起炉灶，直接挂载桌面/移动全端共享的 `SessionDirectory` 组件（详见[左侧会话目录统一化方案](./SESSION-DIRECTORY-PLAN.md)）。
2. **MobileChatFlow（原生消息流）**
   - 直接订阅 `dsh-tavern-remote` / 酒馆会话投影渲染对话楼层、流式输出、楼层操作行（复用 `TurnRegenIconButtonUi`）、变量回执与卡片自定义 HTML/iframe/舞台演出槽（保持 `isolation: isolate`）。
3. **MobileComposer（原生吸底输入框）**
   - 原生 `<textarea>`（`autoSize`）+ 附件/引用芯片 + 现有 `DockButtonUi` / `CandidateQuestionCardUi` / `BodyEditPanelUi`，不再与 DSH 桌面 Lexical 编辑器和随机类名搏斗。
4. **WorkbenchRouter & SettingsHub（工作台与设置挂载器）**
   - 将自包含化的 `src/ui/settings/*`、`src/ui/workbenches/*`、`src/ui/overlays/*` 与 5 个内置插件前端直接挂载进右侧抽屉或全屏子页，通过同一份 `TavernClientBridge` 读写服务端数据。
5. **HostSettingsParity（补齐原属 DSH 宿主的基础设置）**
   - 脱离 DSH 设置弹窗后，补齐**模型提供商 / API Key 管理**（直接调 DSH 后端现成模型接口，并在提供商卡片内直接嵌入已抽离的 `ProviderRouting`、`VertexRegion` 与 `DecisionModels` 自包含组件）以及少量通用偏好（明暗主题、语言、Pocket / 远程连接状态）。

### 3.2 对话流、舞台卡与四类运行时基础设施边界

为了避免 Mobile Shell 沦为“只能看纯文本的演示壳”，以下 6 块游玩与运行时能力明确纳入同一套共享架构，不按端重复造轮子：

| 能力域 | 现状与处理策略 | 复用方式 |
| --- | --- | --- |
| **普通对话流与输入框 Dock** | 桌面端已通过 `host/chat-flow.js` + `story-transcript-list.js` 接管 DSH `conversation.chat.flow`，四周由 `play-controls.js` 注入按钮与候选项 | 配合「对话流与输入框 Dock 专项」，将楼层正文、卡片 HTML 隔离槽、候选项、楼层操作行、Dock 抽为共享核心模块；桌面挂 `conversation.chat.flow`，Mobile Shell 挂原生滚动画布与吸底输入区 |
| **舞台卡（`dsh-tavern-stage`）** | 独立包 + `isolation: isolate` 豁免内容域，通过 `stage-session-binding.js` 消费标准 RPC 与信号订阅 | **直接复用，不重写舞台引擎**；只需把 `stageSessionInputs` 对 `ctx.sessions` 的少量桌面依赖抽成通用适配器，即可原样挂入 Mobile Shell 中间画布 |
| **人物卡互动沙箱与脚本桥** | 重度卡片依赖自定义 HTML、常驻状态栏 iframe、仿真手机（`mods/phone`）、`widget-sandbox.js` 与 Slash 命令 | 将沙箱通信桥、HTML 隔离槽与 Slash 执行入口从 `client.js` 大闭包解耦，让 Mobile Shell 与服务端卡片运行器（`DSH_TAVERN_SERVER_SCRIPTS`）完整联动 |
| **轻量 `tavernUi` 插件宿主** | 5 个内置插件（命运之骰、叙事阻尼器、剧情罗盘、记忆簿、侧边导演）与配图/语音/第三方插件通过 `ctx.tavernUi` 注册面板、楼层视图、正文标记与媒体渲染 | Mobile Shell 内置一层极薄的 `tavernUi` 注册表宿主，让现有插件免改代码、无需“手机专用版”即可自动挂载 |
| **媒体、音频与 `PlatformBridge`** | 远程媒体租约（防 `localhost` 泄露）、TTS/BGM 移动自动播放限制、导入导出（PNG/JSON/ZIP/画廊）、Android 原生返回与文件桥 | 收口为统一 `PlatformBridge`：普通浏览器走标准 Web API 降级，Android APK 接极简原生桥（退栈、文件选择、下载分享、触感） |
| **P4 统一主题系统（终态）** | 待对话流/Dock 与左侧目录彻底脱离旧 `tavern.css` 后推进 | 全站（桌面 DSH + Mobile Shell）100% 消费 `--dsh-ui-*` 语义 Token，换肤只需替换 Token 表，零 `!important`、双端同步生效 |

### 3.3 保留与退场清单

| 模块 | 过渡期 | 切换完成后 |
| --- | --- | --- |
| `src/ui/**/*.tsx` + `@dsh-tavern/ui` | 全端共享 | **永久保留，唯一业务视图源** |
| DSH 桌面端插件入口 | 不变 | **永久保留** |
| `dsh-pocket` 局域网/公网通道与扫码认证 | 手机浏览器访问入口路由至 Thin Mobile Shell | **只留网络代理与认证，零前端 UI 注入** |
| `dsh-tavern-remote` & Android 原生桥（下载/返回/触感） | 直接对接 Thin Mobile Shell | **保留协议与极简原生桥** |
| `dsh-web-mobile`（1.4 万行 / 582 `!important`） | 仅作回退开关保留 | **整包退场** |
| `mobile-layout.js`（659 行） & `tavern.css` 294 个宿主覆写 | 仅桌面窄窗按需保留极少规则 | **大幅裁剪或退场** |

---

## 4. 分阶段落地路线（可灰度、可随时回退）

> **当前进度**：`tavern-plugin/packages/dsh-tavern-mobile-shell/` 独立入口（`/api/dsh-tavern/client-assets/mobile/index.html`）已建立 MVP 雏形，已跑通基础文本对话流、`/api/remote.mux` 订阅、基础会话列表（`src/ui/mobile/History.tsx`）与少量设置项，并保留回退完整界面的开关。

- **Phase 1 · 抽离共享目录与自包含设置（消除双轨分叉）**
  - 按[左侧会话目录统一化方案](./SESSION-DIRECTORY-PLAN.md)将 `History.tsx` 与桌面 `sidebar.js` 收拢为共享 `SessionDirectory.tsx`。
  - 将原插进 DSH 设置的酒馆本体模块（全局设置、上下文压缩、酒馆插件管理、关于、决策模型、提供商路由、Vertex 地区）抽为自包含 TSX，桌面端 `main.js` 与 Mobile Shell 设置页共用同一份代码。
- **Phase 2 · 全量游玩能力与宿主设置对齐**
  - 补齐 Mobile Shell 的模型提供商 / API Key 管理页与通用偏好设置；逐步将右侧工作台控制器自包含化并挂载进 Mobile Shell。
  - 接入舞台演出、常驻状态栏 iframe、候选项/重生成/正文编辑、5 个内置插件工作台、配图/画廊/语音、Android 原生返回/文件分享桥。
- **Phase 3 · 切换默认入口 & 退场旧外挂**
  - Pocket 手机访问（只留代理与扫码认证，零 UI 注入）与 Android APK 默认切到 Thin Mobile Shell（保留紧急回退开关一版），验证稳定后整包下线 `dsh-web-mobile`、`mobile-layout.js` 与 `native-session-drawer.js`。

---

## 5. 风险与边界提醒

1. **DSH 宿主独有能力**：若未来用户希望在手机上使用非酒馆的通用 DSH 插件（例如第三方代码/工具插件），Thin Mobile Shell 默认只承载酒馆与标准 `ctx.tavernUi` 插件；如需通用 DSH 能力，可通过开关切回完整 DSH 网页。
2. **舞台皮肤与旧人物卡 HTML**：移动端消息流必须继续遵守内容槽隔离规则（不把全局重置注入卡片 HTML / iframe / 舞台），复用既有 `dsh-tavern-stage` 渲染器。
3. **不要同时重写后端**：Phase 0–3 严禁修改后端 RPC 或存储格式，保证电脑端（DSH）与手机端（Thin Mobile Shell）打开同一局会话时数据 100% 互通。
