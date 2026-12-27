# DSH Tavern 独立轻量移动壳方案（Thin Mobile Shell）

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

过去做不了独立移动壳，是因为业务代码全写在 DSH 混淆 DOM 与旧闭包里；现在前端统一化（Wave 0–3 + Wave A–F）已经把两个最难的前提打通了：

1. **业务视图已解耦**：全局/本局/Mod 设置、人物卡、世界书、预设、正则、Skill/Guide、人设、剧本、导入导出、酒馆状态、改卡记忆、候选项/Dock 及 5 个内置插件工作台，均已迁入 `tavern-plugin/src/ui/**/*.tsx` 并消费 `@dsh-tavern/ui`（`@container` + Bottom Sheet + 语义 Token），**不再直接操作 DSH 宿主 DOM**。
2. **后端通信已独立**：酒馆 RPC、WS、`dsh-tavern-remote` 会话信号快照/断线恢复、文件与媒体租约投影均已有独立通道（桌面分享走 Pocket 代理，APK 走 `embedded-proxy.mjs`）。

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

### 3.1 Thin Mobile Shell 只负责 4 个原生组件

总规模预计控制在 **2,000–3,000 行 TSX**（对比当前 1.4 万行 `dsh-web-mobile` + 659 行 `mobile-layout.js` + 294 个宿主覆写 `!important`）：

1. **AppFrame & Drawers（原生单栏框架与抽屉）**
   - 根容器直接使用现代 CSS `height: 100dvh` + `env(safe-area-inset-*)` + 标准 Flex 列布局（顶栏 / 中间滚动画布 / 底部输入区），彻底告别 `position: fixed` 抢视口与 450ms `requestAnimationFrame` 键盘追帧。
   - 左侧会话列表抽屉、右侧酒馆工作台抽屉均由原生 React 状态与手势驱动，**零 `MutationObserver`**、**零 `!important`**。
2. **MobileChatFlow（原生消息流）**
   - 直接订阅 `dsh-tavern-remote` / 酒馆会话投影渲染对话楼层、流式输出、楼层操作行（复用 `TurnRegenIconButtonUi`）、变量回执与卡片自定义 HTML/iframe/舞台演出槽（保持 `isolation: isolate`）。
3. **MobileComposer（原生吸底输入框）**
   - 原生 `<textarea>`（`autoSize`）+ 附件/引用芯片 + 现有 `DockButtonUi` / `CandidateQuestionCardUi` / `BodyEditPanelUi`，不再与 DSH 桌面 Lexical 编辑器和随机类名搏斗。
4. **WorkbenchRouter（右侧工作台挂载器）**
   - 将现有的 `src/ui/settings/*`、`src/ui/workbenches/*`、`src/ui/overlays/*` 与 5 个内置插件前端直接挂载进右侧抽屉或全屏子页，通过同一份 `TavernClientBridge` 读写服务端数据。

### 3.2 保留与退场清单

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

- **Phase 0 · 协议与 Bridge 盘点（1–2 天）**
  - 梳理 `src/ui/` 对 `TavernClientBridge` 的全部依赖，确保 0 处直接读 DSH 私有 DOM；确认会话列表、流式订阅、发送/中断/重试、附件上传、认证接口在无 DSH 前端外壳下均可独立调用。
- **Phase 1 · MVP 最小闭环（1 周）**
  - 搭建 `packages/dsh-tavern-mobile-shell/`（Vite/esbuild + React + `@dsh-tavern/ui`），打通：**登录/连接 → 会话列表抽屉 → 对话流阅读与流式发送 → 挂载「本局设置 + 全局设置 + 人物卡库」**。
  - 通过独立路由（如 `/m` 或配置开关）灰度体验，**完全不影响现有桌面与旧移动入口**。
- **Phase 2 · 全量游玩能力补齐（1–2 周）**
  - 接入舞台演出、常驻状态栏 iframe、候选项/重生成/正文编辑、5 个内置插件工作台、配图/画廊/语音、Android 原生返回/文件分享桥。
- **Phase 3 · 切换默认入口 & 退场旧外挂**
  - Pocket 手机访问与 Android APK 默认切到 Thin Mobile Shell（保留紧急回退开关一版），验证稳定后整包下线 `dsh-web-mobile` 与 `mobile-layout.js`。

---

## 5. 风险与边界提醒

1. **DSH 宿主独有能力**：若未来用户希望在手机上使用非酒馆的通用 DSH 插件（例如第三方代码/工具插件），Thin Mobile Shell 默认只承载酒馆与标准 `ctx.tavernUi` 插件；如需通用 DSH 能力，可通过开关切回完整 DSH 网页。
2. **舞台皮肤与旧人物卡 HTML**：移动端消息流必须继续遵守内容槽隔离规则（不把全局重置注入卡片 HTML / iframe / 舞台），复用既有 `dsh-tavern-stage` 渲染器。
3. **不要同时重写后端**：Phase 0–3 严禁修改后端 RPC 或存储格式，保证电脑端（DSH）与手机端（Thin Mobile Shell）打开同一局会话时数据 100% 互通。
