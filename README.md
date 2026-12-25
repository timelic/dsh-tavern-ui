# DSH Tavern UI

面向 [DSH Tavern](https://github.com/flizzywine/dsh-tavern) 和插件作者的 React 组件库与交互手册。使用 [dumi](https://d.umijs.org/) 展示组件，让开发者先看效果、试操作，再把同一份代码带回项目。

[为什么做](#为什么做) · [浏览示例](#浏览示例) · [API 契约、语义令牌与所有权](#api-契约语义令牌与所有权) · [实用验证指南](#实用验证指南) · [本地运行与参与开发](#本地运行与参与开发)

[酒馆前端改造交接](architecture/tavern/README.md) · [多端架构](architecture/tavern/surfaces.md) · [迁移计划](architecture/tavern/migration.md) · [验证手册](architecture/tavern/verification.md)

## 为什么做

玩家在人物卡、本局设置与世界书之间切换时，会反复接触按钮、搜索框和设置项。过去这些页面各自维护控件和样式，外观与交互细节容易漂移。本库的目标是让酒馆界面保持 **DeepSeek Harness（DSH）原生观感**，同时让业务代码只关注数据、校验与保存；人物卡作者的自定义 HTML 与舞台内容继续保留各自视觉边界。

## 浏览示例

| 想做什么 | 从这里开始 |
| --- | --- |
| 查阅 DSH / 酒馆语义令牌与迁移约束 | [设计令牌](docs/components/tokens.md) · [使用与迁移约束](docs/components/guidelines.md) |
| 选图标、调尺寸并复制 JSX | [图标库](docs/components/icon.md) |
| 对照按钮尺寸、图标、危险与提交状态 | [按钮](docs/components/button.md) |
| 测试称呼编辑、确认与取消 | [对话框](docs/components/dialog.md) |
| 查看组件如何组合成酒馆页面 | [人物卡库](docs/examples/cards.md) · [本局设置](docs/examples/session.md) · [世界书详情](docs/examples/book.md) · [舞台素材与 CG](docs/examples/assets.md) · [游玩对话与精修](docs/examples/dialogue.md) |

五个页面样板均使用合成数据，刷新即重置，不读写个人存档或运行中的酒馆。

### 对照桌面和手机

视口宽度 ≥ 1100px 时，左侧展示桌面示例与源码工具，右侧展示雾蓝色 iPhone 17 样机（402 × 874 逻辑像素，基于 [react-mockframe](https://github.com/mbdev3/react-mockframe)）。两侧运行同一份示例但各自维护状态；窄屏可点击「手机预览」展开。新增示例使用 dumi TSX 代码块或 `<code src="…"></code>`，标有 `inline` 的区块不生成独立预览。

### 按用途选择组件

| 场景 | 推荐用法 | 示例参考 |
| --- | --- | --- |
| 设置项单选 | [Select](docs/components/select.md) 通过 `options` 数组渲染，触发上游 Menu | 本局预设、后台模型、世界书状态 |
| 按钮执行命令 / 多项开关 | [Dropdown](docs/components/dropdown.md)（多选用 `selectedIds` + `closeOnSelect={false}`）；自定义触发器用 [Menu](docs/components/menu.md) | 套用模板、人物卡排序、前台工具管理 |
| 浮层内多控件交互 | [Popover](docs/components/popover.md) 保持独立输入与焦点行为 | 人物卡标签筛选 |
| 操作反馈与持续提示 | [Toast](docs/components/toast.md) 短暂提示，[Alert](docs/components/alert.md) 持续展示；普通删除用 `Dialog`，不可逆操作用 `RiskConfirmation` | 世界书保存/删除、开场预览 |
| 状态与快捷键 | [StateDot](docs/components/statedot.md) 配合文字，[ShortcutKeys](docs/components/shortcutkeys.md) 展示按键 | 模型可用性、世界书排序 |
| 复制文本 | `await writeClipboard(text)` 返回是否成功，失败时展示原文供手动复制 | 人物卡名称、图标 JSX |

```tsx
import { SettingRow, Switch } from '@dsh-tavern/ui'

export function SearchSetting({
  enabled,
  onCheckedChange,
}: {
  enabled: boolean
  onCheckedChange: (value: boolean) => void
}) {
  return (
    <SettingRow title="联网搜索" description="仅影响当前对话">
      <Switch label="联网搜索" checked={enabled} onCheckedChange={onCheckedChange} />
    </SettingRow>
  )
}
```

## API 契约、语义令牌与所有权

### 核心事件与字段契约

- **值控件（`Select`、`Combobox`、`Slider`、`NumberInput`、`ChipInput`、`ColorPicker`）**：统一 `value` / `defaultValue` / `onValueChange(next)`。`NumberInput` 区分实时 `onValueChange` 与提交 `onValueCommitted`，支持 `validationMode`（`clamp` / `strict`），取消（`Esc`）与无效输入不触发提交。`Select` 改用 `options` 数组，保留已弃用 `onChange` 兼容回退；与 `onValueChange` 同时传入时仅触发 `onValueChange`，不重复派发。
- **布尔控件（`Switch`、`Checkbox`）**：统一 `checked` / `defaultChecked` / `onCheckedChange(checked)`，保留已弃用 `onChange(checked)` 单次兼容回退，并透传上游专有属性（如 `describedBy`、`indeterminate`）。
- **原生文本输入（`Input`、`SearchInput`、`Textarea`）**：保留原生 `onChange(event)` 与 `forwardRef`，不造冲突值回调。
- **按钮、字段与浮层**：`Button` / `IconButton` 由本库维护公开类型（`loading` 自动禁用并同步 `aria-busy`）；`<Field>` 保留直接子节点自定义 `id`，提供 `Field.Control` 显式绑定与 `Field.Reset` 隔离副控件；浮层统一 `open` / `defaultOpen` / `onOpenChange`；`useControllableState` 支持批处理函数式更新。

### 轻量文案覆盖（`TavernUIProvider`）

组件库默认开箱使用中文常量 `zhCN`，无需外层 Provider、无全局可变状态、无主题运行时与额外依赖。需要局部或整树替换默认交互/无障碍文案时，可用可选的 `TavernUIProvider` 传入 `locale={Partial<TavernUILocale>}`（或用 `useTavernLocale()` 读取当前生效文案），优先级固定为 **组件显式文案属性（per-prop） > 内层 `TavernUIProvider` > 外层 `TavernUIProvider` > 默认中文 `zhCN`**。

```tsx
import { Alert, FailureNotice, TavernUIProvider } from '@dsh-tavern/ui'

export function LocalizedPanel({ onRetry }: { onRetry: () => void }) {
  return (
    <TavernUIProvider locale={{ retry: '重新加载', closeAlert: '收起提示' }}>
      <Alert closable onClose={() => {}}>
        当前仅覆盖默认交互文案，未传入的键继续回退至 zhCN。
      </Alert>
      <FailureNotice message="读取列表失败" onRetry={onRetry} />
      {/* 单个组件传入显式属性时优先于 Provider */}
      <FailureNotice message="读取缓存失败" retryLabel="立即刷新" onRetry={onRetry} />
    </TavernUIProvider>
  )
}
```

> **覆盖范围**：`TavernUILocale` 涵盖本库自有的默认按钮、占位符、校验与无障碍文案，已全面接入 `ConfirmDialog`、`PromptDialog`、`Alert`、`InlineAdd`、`FailureNotice`、`Field`、`HelpTip`、`Section`、`SettingRow`、`ErrorBoundary`、`PanelSkeleton`，以及表单控件 `SearchInput`、`Select`、`Combobox`、`NumberInput`、`ChipInput`、`ColorPicker`；业务内容文案与上游 `@seekbuddy/dsh-ui` 未透出的内部文案不在覆盖范围内。

### 语义令牌（`--dsh-ui-*` 与 `tokens.semantic`）

组件 CSS Modules 与 `tokens.semantic` 优先读取酒馆宿主语义变量（`--dsh-ui-*`、层级 `--dsh-z-*`、安全区 `--dsh-safe-*`、动效 `--dsh-motion-*`），并以 DSH 上游 `--dsw-*` / 标准值作为回退，**不在库内写入全局 `:root` / `body` 覆盖，也不使用 `!important`**。独立应用引入 `@dsh-tavern/ui/tokens.css`、`/style.css`（及可选 `/theme`）即呈现 DSH 默认外观；宿主与皮肤层覆写 `--dsh-ui-*` 时，核心控件及挂载在 Top Layer / Portal 的浮层可直接继承。完整映射见 [设计令牌](docs/components/tokens.md)。

### 入口划分与源码所有权

- **单一上游基线**：仅对齐锁定的 `@seekbuddy/dsh-ui@0.3.0`（对应 DSH `0.3.0-rc.4`）与宿主 `@deepseek-ai/dsh-client-ui-primitives`；不维护旧版 DSH 历史兼容矩阵（参见 [UI-ARCHITECTURE-REVIEW.md](UI-ARCHITECTURE-REVIEW.md) 顶部历史说明）。
- **入口与打包边界（模块化 ESM vs 宿主单包）**：根入口 `@dsh-tavern/ui` 导出轻量组件与 `tokens`，重型渲染拆至 `/markdown`、`/blocks`，图标与独立主题运行时位于 `/icons`、`/theme`。独立应用入口均以模块化 ESM 产物发布并声明 `sideEffects: ["**/*.css"]`，支持按组件 tree-shaking 与共享 Context 单例，**默认样式引入路径保持不变**（仍引入 `@dsh-tavern/ui/tokens.css` 与 `@dsh-tavern/ui/style.css`）；宿主插件入口 `/host` 维持单文件打包的 `host.mjs`（按 `@layer dsh.primitives` 注入样式，共享宿主 React 与 DSH 原语）。
- **所有权与内化准入**：
  - **本库所有**：核心高频控件的公开类型与事件契约（`Button`、`IconButton`、`Input`、`SearchInput`、`Textarea`、`Select`、`Switch`、`Checkbox`、`Field`、`NumberInput`、`Combobox`、`Slider`、`Popover` 等）、酒馆排版/反馈控件（`Section`、`SettingRow`、`PanelHeader`、`ListItem`、`Alert`、`Text` 等）及浏览器回归测试。
  - **上游薄复用**：基础原语与 `--dsw-*` / `--dsh-*` 令牌优先直接复用 DSH `0.3.0-rc.4` / Seekbuddy 镜像；`/markdown`、`/blocks` 与低频社区组件按需消费。
  - **内化标准**：默认不复制上游源码；仅当薄封装无法满足提交/取消/焦点契约、需要酒馆独有能力，或独立预览与宿主存在不可薄适配的分歧时才最小化内化，并记录 `0.3.0-rc.4` 来源、原因与回归用例。

## 实用验证指南

首次运行 Playwright 浏览器测试前，先安装 Chromium：

```sh
npx playwright install chromium
```

> 除 `npm test`（内部自动执行 `npm run build`）外，单独运行基于构建产物的聚焦脚本前，请先执行 `npm run kit` 更新 `kit/dist/`。

| 想验证什么 | 命令 | 覆盖内容与前提 |
| --- | --- | --- |
| 全量本地回归 | `npm test` | 自动执行 `npm run build`（`kit` + `dumi build`），再依次运行 `tests/host.mjs`（严格 `0.3.0-rc.4` 清单）、`tests/host-integration.mjs`（Tavern `@include-esm` IIFE 宿主模拟）、`tests/contracts.mjs`、`tests/site.mjs`。 |
| 聚焦核心契约 | `npm run kit && npm run test:contracts -- state field number-input controls locale form-locale` | 运行 `kit/dist` 浏览器契约测试，可按需只传部分套件名：`state`、`field`、`number-input`、`controls`、`locale`、`form-locale`。 |
| 模块化 ESM 与包体守卫 | `npm run kit && npm run test:bundle` | 验证模块化 ESM 按需 tree-shaking、默认 CSS 保留、共享 Context 单例及包体上限（`tests/bundle-size.mjs`）。 |
| 消费者类型与 React 矩阵 | `npm run kit && npm run test:consumer` | 对 `npm pack` 产物在临时目录做隔离 `npm install`，分别在 **React 18.2** 与 **React 19.2** 下验证 `tsc` 严格 `Bundler` 检查（`strict: true`、`skipLibCheck: false`）、esbuild 打包及浏览器键盘交互。 |
| 相邻酒馆契约（可选） | `npm run test:tavern` | 默认以只读方式读取相邻仓库 `../dsh-tavern`（可用 `DSH_TAVERN_ROOT` 或 `-- --tavern-root` 指定），核对 14 个插件 UI 导出与设置流程；找不到仓库时自动跳过（传 `-- --require-tavern` 强制失败）。**运行前请先检阅 [tests/tavern-contract.mjs](tests/tavern-contract.mjs)**，该脚本直接加载相邻酒馆源码在浏览器中执行。 |
| 视觉与语义令牌基线 | `npm run kit && npm run baseline:visual` | 无服务检查亮/暗 × 桌面/手机截图、横向溢出、`--dsh-ui-*` 动态覆盖与恢复及产物包体，输出写入 Git 忽略目录 `dist/visual-baseline/`（含 `report.json` 与 `*.png`）。 |

### 真实边界与未完成项

- **已覆盖范围**：上述测试覆盖独立 dumi 预览站、独立 ESM 打包产物、基于严格 `0.3.0-rc.4` 清单与 Tavern `@include-esm` 加载形态的宿主模拟环境，以及可选的相邻 `dsh-tavern` 只读源码契约。
- **未迁移边界**：**完整 `dsh-tavern` 业务产品尚未迁移至本组件库**，本手册也未直接接入运行中的生产酒馆宿主；以上脚本用于守住核心契约、类型兼容与打包边界，**不代表酒馆全量页面或全端生产验收完成**。
- **仓库来源说明**：本仓库为独立 dumi 试验项目，初始组件源码与合成数据从 `dsh-tavern-ui` 的 `d0a539c` 复制，两者不自动同步；因 dumi 2.4.59 对转发引用与第三方类型解析有限，按钮页单独维护常用参数表。

## 本地运行与参与开发

环境要求：Node.js 24、npm、Python 3（仅用于预览 `dist/` 静态站）。

```sh
git clone https://github.com/timelic/dsh-tavern-ui-dumi.git
cd dsh-tavern-ui-dumi
npm ci
npm run build
npm run preview
```

打开 [http://127.0.0.1:6007/](http://127.0.0.1:6007/) 预览手册（例如 `/components/button/`、`/components/icon/`）。修改源码后重新执行 `npm run build` 刷新即可。

开发约定：

1. 先查 [组件目录](docs/components/) 与 [组件包入口](kit/src/index.tsx)，优先复用现有实现。
2. 简单示例写在 Markdown TSX 代码块中，复杂或多文件示例放入 [demos/](demos/) 引用，保证预览与复制源码同源。
3. 组件样式维护在 `kit/src/components/*.module.css`，跨组件共享微样式放在 [共享样式](kit/src/styles/shared.module.css)；涉及弹层、焦点或布局改动时，配合 `npm run kit` 与上方聚焦脚本验证。

## 许可证

沿用 [GNU AGPL v3](LICENSE)。
