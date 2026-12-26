# 多端边界和决策

> **接手请先读[当前交接](../HANDOFF.md)。** 此文记录接入前的调研。版本、命令、测试结果与待办仅适用于当时的快照。

[交接入口](README.md) · 下文路径相对酒馆仓库。表中描述 e32c008c 的 Profile 组装，手装插件和实际安装清单仍需核对。

## 先区分三个问题

1. **谁运行酒馆？** 主机 Profile 决定加载哪套导航和插件。
2. **用户从哪里进入？** 桌面、本机浏览器、分享链接、服务器登录、内嵌 WebView 的认证与连接不同。
3. **页面现在有多少空间，用户怎么输入？** 同一链接可在电脑窄窗、手机横屏、大平板打开。容器宽度决定排版，输入方式决定触控与键盘交互，原生能力需单独探测。

例如电脑分享给 Android Chrome，仍使用电脑这端提供的页面和插件。Android 安装包内打开本地酒馆走另一条路径。仅凭 Android UA、屏宽或 URL 无法选对外壳。

| 谁组装 Profile | 默认移动布局来源 | 需要保留和验证 |
| --- | --- | --- |
| Desktop / NEXT | dsh-pocket，包含 mobile-nav | 桌面鼠标、局域网或公网扫码、手机访问设置、文件预览和模型选择 |
| Android / 设置 DSH_TAVERN_MOBILE_LAYOUT=1 的 CLI | dsh-web-mobile | WebView 键盘、返回、文件、抽屉、原生桥和本机代理 |
| 普通 CLI | 默认不强加布局，保留用户安装项 | 无移动插件也可用的基础页面，安装插件后仍只有一个导航拥有者 |
| 服务器浏览器访问 | 按服务器实际 Profile | 单独核对登录插件、反代、断线和重新登录，不能假定装有 Pocket |

依据见 `bin/profile-configuration.mjs` 的 mergeProfileManifest、`tests/pocket-profile.test.mjs`、酒馆 README 的手机远程访问说明。Pocket 与 web-mobile 都包含 mobile-nav，安装器在指定布局时排除冲突项。不要在页面里再挂一套导航。服务器登录插件和公网隧道需要独立环境验证。

## 一条设置操作的责任划分

| 责任 | 放在哪里 | 不应扩散的依赖 |
| --- | --- | --- |
| 输入草稿、组合输入、焦点、错误关联、菜单键盘、可访问名称 | 组件库 Field / NumberInput / Select 等 | 不知道会话、RPC、Pocket、Android |
| 哪项生效、何时保存、如何恢复、全局与本局覆盖 | 酒馆同一份 feature 与设置服务 | 不按设备复制状态或提交逻辑 |
| 行列切换、局部滚动、弹层可见空间 | 工作区按可用宽度排版，弹层读实际可视区 | 不以全局 isMobile 决定全部交互 |
| slot 注册、React、主题、通知、叠层和销毁 | 酒馆宿主适配入口 | 组件和页面不自行查宿主私有 DOM |
| 导航、手势、软键盘、安全区、原生下载与返回 | 当前外壳及有相应能力的桥 | 普通浏览器不依赖原生对象 |
| 登录、代理、会话恢复、HTTP / WS 选择 | 现有宿主和酒馆网络层 | 组件不拼本机 URL、不保存凭据、不另起连接 |

### 网络分享的重点是恢复语义

`tavern-plugin/src/client/main.js` 的 rpc() 已区分 Remote 小型控制读取、酒馆 WS 与 HTTP。带来源约束的媒体租约投影和 keepalive 保留原路径。包 `dsh-tavern-remote/src/client.ts` 提供会话信号快照和恢复，和向朋友提供访问入口的 Pocket 分工不同。Android 代理见 `android/dsh-tavern-entry/embedded-proxy.mjs`。继续使用既有 rpc 和资源解析入口，保留 AbortSignal、作用域、宿主鉴权和取消语义。

- 读取慢时保留上次确认值并标出刷新状态。相同作用域合并并发读取，切会话后丢弃旧响应。断线恢复只重新拉取需要的数据。
- 写入明确失败时恢复确认值并在当行提示。若发送后掉线，服务端可能已经保存，先显示“保存结果待确认”，恢复后回读核对，禁止自动重放。不能核实时保留人工重新确认入口。
- 两台设备同时改设置时，前端请求序号只能防本页乱序。没有服务端条件写入协议就不能承诺跨设备无冲突。先回读展示真实值，另行评估协议变更。
- 使用服务器返回的可访问资源地址。远程浏览器的 localhost 指向访问者自己。上传、下载、复制和原生分享各自检查可用性，提供普通文件选择、可选中文本等降级路径。

### 已查到的样式冲突

`dsh-web-mobile/src/client/platform/breakpoints.ts` 的主条件是最大 1023px **且**主指针粗，抽屉另用小于 768px，部分触摸操作只看指针。Pocket 2.13.3 的 MOBILE_CSS 含仅按最大 1023px 生效的规则。窄桌面要单测。不要把两者的断点简单取并集。

Pocket 用 `[aria-modal="true"]:has(> :first-child > :last-child > button):not(:has([role="navigation"]))` 识别设置面板，曾把选卡内容压成 32px。`features/sidebar.js` 的 tavernDialogPanel 和 `asset-pack-ui.js` 有隐藏首节点规避逻辑。仓库的 Pocket 补丁只增加服务控制 slot，未消除该选择器。保留现有保护，新增弹窗先用真实 CSS 做回归。优先让上游限定到自己的设置根节点，必要时在宿主适配处集中兼容并标注撤除测试。不要移除 aria-modal 或到处加空节点。

现有 `stylesheet.js` 声明了层顺序，普通未分层规则仍可能压过分层组件样式。先检查迁移区域和 portal 的计算样式、主题变量继承和加载顺序，逐条收窄冲突选择器。保留 Paper、Dream Skin、舞台分段加载、人物卡 HTML 与 iframe 隔离。禁止把全局 reset 注入内容区。
