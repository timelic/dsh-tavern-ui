# DSH Tavern 前端统一化与 Mobile Shell 总路线图（Roadmap）

> **盘点基线（2026-12-27）**：
> - 组件库 `dsh-tavern-ui`：`main`（`@dsh-tavern/ui@0.2.1`）
> - 酒馆主仓库 `dsh-tavern`：`feat/unified-ui-wave3 @ b9d5bcde`（已合并 `origin/main` `ec0cd0f4`，未合回 `main`、未 push）
>
> **终极目标**：一套共享前端业务 + 统一 `@dsh-tavern/ui`，桌面端稳稳跑在 DSH 插件里、移动端跑在干净的 Thin Mobile Shell 里，功能 **100% 对齐、零重复维护**，彻底退场 `dsh-web-mobile` / `mobile-layout.js` / 旧 CSS 补丁，最终具备一套 `--dsh-ui-*` Token 全端换肤能力。

---

## 一、已完成（Phase 0 → Phase 3 + 技术债收口 + 真机/实应用验收）

| 模块 | 关键提交 / 产物 | 说明 |
| --- | --- | --- |
| **独立组件库 `@dsh-tavern/ui@0.2.1`** | `dsh-tavern-ui/kit/` | 零上游 DSH 私有依赖，对齐 DSH 0.3.0 单色极简风，自带 `@container` 自适应、`<768px` 自动 Bottom Sheet、`OverlayStack` 与 `--dsh-ui-*` Token |
| **侧栏工作台、设置页、对话 Dock 与目录统一** | Wave 0–3、Wave A–F、`f44eeca7`、`5229e6de` | 全部工作台、设置页、弹窗、对话 Dock/候选项与全端共享 `SessionDirectory` 均已对齐 `@dsh-tavern/ui`；退役 Android 原生抽屉 |
| **Phase 1 · 自包含设置 TSX + 宿主配置对齐** | `efe231cd`、`11a72af6` | 落地自包含 `DecisionModels`、`VertexRegion`、`ProviderRoutingSection`、`ContextCompactionSection`；Mobile Shell 补齐「模型与 API Key」与「通用偏好」；打通响应式 `tavernSessionSignals` |
| **Phase 2 · 共享对话流、互动沙箱、舞台与插件宿主** | `e7120778`、`14f6b512` | 落地 `StoryTurnBody`、`CardHtmlFrame`（含 `TavernHelper` 变量/世界书/事件桥）、`MobilePersistentStatusRuntime`、`MobileCardAppDock`、`StageSurface`；Mobile Shell 接入 5 个内置面板 + 配图/语音/STcontext |
| **Phase 3 · `PlatformBridge` 与旧移动外挂整包退役** | `54cfa952`、`3b34cfee` | 落地统一 `PlatformBridge`（防 `localhost` 媒体泄露、Android 原生下载桥、音频生命周期、文件选择与触感）；**整包删除 `dsh-web-mobile`、`mobile-layout.js` 及 17 个历史外挂测试（净减 32,358 行）** |
| **CSS 瘦身与未分层 `host-overrides.css`** | `9ca83021`、`9cd1afa3` | 删除死仿真手机与旧移动 CSS，抽离未分层 `host-overrides.css` 并 Token 化颜色；`!important` 由 1,038 降至 **331（-68.1%）**，硬编码颜色由 367 降至 **168（-54.2%）** |
| **技术债收口（素材库/改卡/第三方插件/桌面收敛）** | `2e66e1ac`、`8b63f853` | Mobile Shell 接通真实 `packClient`（`/api/dsh-asset-library/v2/control`）与舞台状态探测；支持改卡会话与第三方插件动态挂载；桌面 `DecisionModels` 与 `ProviderRouting` 统一委托自包含 TSX；清理残余旧测试引用 |
| **实应用验收与 5 项缺陷闭环** | `1b694e51`、`ec071945`、`9b0643b7` | 桌面真实宿主 + Pocket + `?tavernShell=mobile` + Android `Pixel_9_Pro` APK 实测 5/5 通过：修复左栏 `narrowLayout`、全屏退出按钮 Portal 置顶、双端素材包管理完整接入 `packUi.App` + `createPackTransport()`（含 `libraryOnly` TDZ 修复）、关闭调试视图隐藏折叠 Reasoning、消除移动壳插件 404/405 |

---

## 二、P3.5 构建与跨端验收

酒馆通过 `file:vendor/dsh-tavern-ui-0.2.1.tgz` 与锁文件校验值固定组件库。两个构建入口均从包导出解析依赖。无需 npm 账号或同级源码目录。升级步骤见 [README](../README.md#酒馆使用本地包)。

| 范围 | 本轮检查 | 边界 |
| --- | --- | --- |
| 组件库 | 独立安装打包产物，在 React 18.2 和 19.2 下检查类型、打包及键盘交互。56 个组件文档与六组契约通过。修复菜单方向键与父子弹层同时挂载时的 Esc 顺序 | dumi 只用于文档站 |
| 构建 | 独立目录解出酒馆提交，pnpm 11.8.0 离线冻结安装，类型检查、架构守卫、双端构建和产物一致性检查通过 | 离线安装使用已有依赖缓存 |
| 桌面 | DSH 0.3.0-rc.4 实窗切换本局设置与世界书库，核对五个内置插件。随后同步 0.2.1 构建 | 最终同步后未重启用户窗口 |
| 浏览器与宿主 | 33 个测试文件共 170 项通过，覆盖目录、对话设置、Pocket、卡库、素材、舞台、插件、代理及 RPC 等 | 修复供应商路由保存结构、移动端并发设置和正文状态占位符 |
| Android | Pixel 9 Pro 模拟器，ARM64 调试包，10 步通过，页面错误为零。测试卡开局、收发、重载、冷启动回到正文，另手测软键盘、本局设置和系统返回关闭选单 | 复用 Android 运行时并更新应用源码与前端，使用固定回复模型 |

架构守卫仍记录 331 处 `!important`、168 处硬编码颜色、1 处高层级值。后续按页面逐步替换。公网分享、真实供应商推理、任意第三方插件和实体 Android 设备尚未全面验证。

## 三、后续工作

1. 推进 P4 统一主题预设与换肤入口，优先覆盖桌面与移动共用的控件、弹层和设置页。
2. 发布前补齐目标设备和真实服务验收。独立决定主线合入与推送时间。若切换到 npm，再确认账号与作用域权限。

---

## 关联文档

- 设计与重写规范：[DESIGN-PRINCIPLES.md](./DESIGN-PRINCIPLES.md) · [UI-REWRITE-PLAYBOOK.md](./UI-REWRITE-PLAYBOOK.md)
- 移动壳与目录专项：[THIN-MOBILE-SHELL-PLAN.md](./THIN-MOBILE-SHELL-PLAN.md) · [SESSION-DIRECTORY-PLAN.md](./SESSION-DIRECTORY-PLAN.md)
- 构建验证与交接细节：[HANDOFF.md](./HANDOFF.md)
