# 验证手册

> **接手请先读[当前交接](../HANDOFF.md)。** 此文记录接入前的调研。版本、命令、测试结果与待办仅适用于当时的快照。

[交接入口](README.md) · [实施计划](migration.md)

## 可复现的起点

2026-12-26 在酒馆 e32c008c 的独立源码快照上验证。Node 24.19.0、pnpm 11.8.0、Pocket 2.13.3、测试运行时 DSH 0.3.0-rc.4。此处记录环境供复现，后续跟随实际使用的 DSH。需要完整 Git 源码，发行归档会排除 tests 和 docs。pnpm 10 在此快照报 patchedDependencies 不匹配，切换仓库工作流所用版本后冻结安装成功，无需重写锁文件。

在酒馆根目录使用已配置的 DSH 测试运行时、Chrome 和 Playwright Chromium / WebKit，按相关文件运行。下面是本次组合，适用 macOS / Linux。

```sh
pnpm install --frozen-lockfile --ignore-scripts
node bin/ui-architecture-audit.mjs
TAVERN_BROWSER_TESTS=1 node bin/test-tavern.mjs \
  tests/pocket-proxy.test.mjs tests/pocket-client-browser.test.mjs \
  tests/pocket-profile.test.mjs tests/phone-card-picker-pocket.test.mjs \
  tests/mobile-settings-narrow-browser.test.mjs tests/mobile-keyboard-viewport.test.mjs \
  tests/android-embedded-proxy.test.mjs tests/tavern-ws-rpc.test.mjs \
  tests/tavern-remote-transport.test.mjs tests/webserver-auth-compat.test.mjs \
  tests/context-compaction-autosave-browser.test.mjs tests/inline-menu-chip-browser.test.mjs \
  tests/compaction-policy-retention.test.mjs tests/ui-architecture-guard.test.mjs
```

**原始结果为 81 项，78 通过，3 失败，0 跳过。** 单独的审计命令和最后一个测试反映同一组问题。安装命令描述本次隔离测试环境，日常安装按酒馆仓库要求执行。

- 两项 inline-menu-chip-browser 超时。测试两处单读 inline-field.js，缺少正式入口先加载的 ui/primitives.js（提供 placeFloating）。在临时副本中两处都按正式顺序拼接脚本，保留 Chrome 渠道和全部断言，2/2 通过。未修改酒馆原件。
- 一项 ui-architecture-guard 失败。tavern.css 的 !important 为 403（基线 383）、硬编码颜色 574（561）、高 z-index 1（0）。theme.css 的 !important 为 64（63）。新增 --dsh-send-* 前缀，主客户端 MutationObserver 19（18）。按扫描器口径记录，不代表整个插件生态。修复前先重跑，避免机械照抄数字。
- 已通过的覆盖包括 Pocket 实际代理与本地模拟上游的 HTTP/WS 会话恢复、配置互斥、Pocket 设置 slot、WebKit 选卡布局、窄屏设置、Android 内嵌代理、WS 断线读写语义、压缩自动保存等。各测试使用的宿主和网络边界不同，尚无一条端到端测试串起全部环节。

### 组件库与 Pocket 的交叉探针

组件库 31a757e 构建后，将 [编辑称呼示例](../../demos/Dialog.tsx) 解析到 kit/dist/index.js，加载 tokens.css 和 index.css。在 Chromium 打开弹窗，按酒馆 tests/phone-card-picker-pocket.test.mjs 的方式提取已安装 Pocket 客户端 MOBILE_CSS，追加到页面。前后各等 350ms，记录 aria-modal 面板的 offsetWidth / offsetHeight，检查是否匹配 [设置面板选择器](surfaces.md)。

| 视口与输入 | 注入前 | 注入后 | 命中设置选择器 |
| --- | --- | --- | --- |
| 390×844 触摸 | 342×194 | 342×194 | 否 |
| 844×390 触摸 | 380×194 | 380×194 | 否 |
| 700×760 鼠标 | 380×182 | 380×182 | 否 |

这是一次独立样式探针，没有加载完整酒馆、Pocket 脚本、系统键盘和第三方皮肤。不能据此删除自定义弹窗的保护节点。迁移时用真实页面加自动化断言，优先检查标题、滚动、焦点和操作可达性，避免写死这些尺寸。

## 每批怎样验收

在组件库根目录验证组件改动或更新宿主包。确保 test:tavern 日志指向本次酒馆源码。视觉基线在构建后生成，先保存对照产物再重新构建。

```sh
npm test
npm run test:consumer
npm run test:tavern -- --require-tavern
npm run baseline:visual
```

### B1 同一条操作，换入口重复

1. 用隔离测试数据记录原模式、轮数和计数起点。在电脑打开全局设置，切换到按轮数，选择一个不同的合法值，回车再失焦。按每次有效变更检查请求次数、patch 字段、返回值与计数变化。
2. 在同一服务的分享页面刷新重开，对照已保存值。在手机用失焦改回，回电脑刷新确认。Android 本机独立实例使用自己的测试数据，不要求不同服务自动同步。
3. 输入空值、越界值、同值，尝试 Esc、中文输入法确认和快速重复操作。验证没有意外写入。打开内层菜单后第一次 Esc 仅关菜单，焦点回到触发器，外层仍可继续操作。
4. 模拟首次加载失败、保存明确拒绝、发出后断线、旧读取慢于新保存、切换会话、返回前台。对照服务端记录，验证已执行但丢响应的写入不会重复执行，未成功时能恢复。用受控夹具注入故障。
5. 关闭重开三次，检查重复监听、样式、浮层、请求和未捕获异常。对照初始截图与同环境产物体积。恢复原设置。仅记录脱敏结果。

| 环境 | 额外检查 | 证据 |
| --- | --- | --- |
| 桌面宽窗、700px 鼠标窄窗 | Tab 顺序、滚动、焦点归还、无重复导航 | 录制操作或浏览器断言 |
| Pocket 手机浏览器 390×844、844×390 | 真实分享入口、标题、文件选择、旋转、软键盘后能点确认 | 实机复测加 WebKit / Chromium 用例 |
| Android 安装包内 WebView | 键盘安全区、原生返回只退一层、抽屉、附件、前后台恢复 | 设备与 WebView 版本、实机记录 |
| CLI 无布局插件、服务器登录或反代 | 页面基础可用、会话过期、WS 不可用、资源地址与恢复 | 实际 Profile、请求类型与结果 |
| 默认外观、Paper、Dream Skin、插件及卡片内容 | portal 颜色、层叠、对比度、插件入口、内容不受全局样式污染 | 同场景对照图与契约测试 |

这次没有真实公网分享、外部登录插件、Android 真机或跨设备写入验证。后续报告必须单列未验证环境，不以视口模拟代替实机。不得在交接材料保存真实访问链接、令牌、Cookie、玩家存档或聊天内容。

### 每次交接记录

记录两仓提交、宿主与布局包版本、Profile、入口、视口和输入方式、原始步骤、期望与实际、读写次数和回读结果、通过/失败/跳过、遗留问题与回退提交。新增失败要定位再合并。与本次无关的既有失败附对照证据。
