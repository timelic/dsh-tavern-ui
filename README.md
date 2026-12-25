# DSH Tavern UI

面向 [DSH Tavern](https://github.com/flizzywine/dsh-tavern) 和插件作者的 React 组件库与交互手册。这里用 [dumi](https://d.umijs.org/) 展示组件，让开发者能先看效果、试操作，再把同一份示例代码带回项目。

[为什么做](#为什么做) · [浏览示例](#浏览示例) · [本地运行](#本地运行) · [参与开发](#参与开发)

## 为什么做

玩家从选人物卡、准备开局，到打开本局设置和编辑世界书，会反复遇到按钮、搜索框和设置项。过去这些页面各自定义控件和样式，连同一个按钮放进不同面板，字号和高度都可能变。不仅玩家看得出差异，作者每加一项功能，也得重新决定间距、对齐和交互状态。

我们希望玩家在酒馆里感受到熟悉的 **DeepSeek Harness（DSH）原生界面**，也希望开发者写一个设置项时，只需要关心它显示什么、修改什么。

第一阶段先统一观感，保留玩家熟悉的页面结构、入口和操作习惯。组件负责排版、视觉状态和通用交互，业务页面继续负责数据、校验和保存。人物卡作者自己的 HTML 和舞台内容保留各自的风格。

## 浏览示例

| 想做什么                           | 从这里开始                                                                                                        |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 查阅 DSH 颜色、字号、圆角与迁移约束 | [设计令牌](docs/components/tokens.md) · [使用与迁移约束](docs/components/guidelines.md)                           |
| 选一个图标，调整大小并复制 JSX     | [图标库](docs/components/icon.md)                                                                                 |
| 对照主次按钮、尺寸、图标和提交状态 | [按钮](docs/components/button.md)                                                                                 |
| 试试修改称呼、确认和取消           | [对话框](docs/components/dialog.md)                                                                               |
| 看组件如何组合成酒馆页面           | [人物卡库](docs/examples/cards.md) · [本局设置](docs/examples/session.md) · [世界书详情](docs/examples/book.md) · [舞台素材与 CG](docs/examples/assets.md) · [游玩对话与精修](docs/examples/dialogue.md) |

上面的链接打开仓库源码。要操作示例，请在本地启动手册。五个页面样板使用合成数据，刷新后重置，不读取个人存档，也不会写入正在运行的酒馆。

### 对照桌面和手机

窗口宽度达到 1100px 时，左侧保留桌面示例和源码工具，右侧显示 雾蓝色 iPhone 17 样机（402 × 874 逻辑像素，使用 [react-mockframe](https://github.com/mbdev3/react-mockframe)）。两侧运行同一份示例，各自维护交互状态。用样机顶部的下拉框切换同一页的不同示例，刷新按钮只重置手机端。窄屏可点「手机预览」展开。

新增示例时使用 dumi 的 TSX 代码块或外部 `<code src="…"></code>`，由主题自动读取示例地址。多示例页面用二级或三级标题区分示例。标有 `inline` 的内容不生成独立预览。扫码在真机上打开时，手册地址需要能从手机访问，电脑上的 `127.0.0.1` 只适合本机预览。

### 组件与令牌从哪里来

页面和示例统一从 `@dsh-tavern/ui` 引入轻量组件与 `tokens` 类型化引用；重型渲染能力按需从 `/markdown`（`MarkdownText`、`CodeBlock`、`JsonBlock`）与 `/blocks`（`DiffBlock`、`JsonTree`、`FileTypeIcon`）引入，避免 Shiki / KaTeX 进入首屏。独立应用从 `/icons` 取完整图标集、`/theme` 取上游明暗主题运行时，依次加载 `/tokens.css` 和 `/style.css`。宿主插件使用 `/host`，自动共享 DSH 宿主的主题令牌、字体设置与原生控件。

新增组件或能力时，先检查上游 DSH（`ui-primitives` / `ui-theme`）与 `@seekbuddy/dsh-ui` 的公开导出：能力一致就直接共享再导出，需要补充酒馆行为时保留薄封装（例如 `Popover` 复用上游 `MenuSurface` 与 `focusWithoutRing`，`Section` 封装 `Card` / 官方 `settings` 设置卡片与分隔线），只有缺少等价能力时才在包内扩展。

- **DSH 原生控件与主题**。在宿主中直接复用 `Button`、`Input`、`InlineEditor`、`Menu`、`MenuSurface`、`Modal`、`Pill`、`SegmentedTabs`、`HoverCard`、`DisclosureRow`、`QuotePreview`、`TextShimmer`、`ConnectionIndicator`、`UserMessageBubble`、`ImageLightbox`、`DraggableImage`、`ZoomControls`、`DropZone`、`AnimatedRows`、`MarqueeText`、`RiskConfirmation` 等官方原语，以及 `ui-theme` 的全部 `--dsw-*` / `--dsh-*` 令牌。
- **[Seekbuddy UI](https://github.com/seekbuddy/dsh-ui)**。独立预览直接共享其同步自 DSH 的 `tokens.css`、`/theme` 运行时与基础控件，并复用 `Card`、`Spinner`、`Empty`、`Tabs`、`StatusBadge`、`Mark`、`Pagination`、`Timeline`、`Upload`、`DatePicker`、`QrCode`、`MessageProvider` 等社区扩展。
- **酒馆组件**。将反复出现的布局和操作组合成 `SettingRow`、`PanelHeader`、`ListItem`、`Select`、`Dropdown`、`Popover`、`Alert`、`Text` 等，严格遵循 DSH 的 0.5px 发丝线、圆角阶梯、超级椭圆与无 hover 退化规范。

例如，为当前对话添加一个开关，业务层只需传入状态和更新回调。

```tsx
import { SettingRow, Switch } from '@dsh-tavern/ui'

export function SearchSetting({
  enabled,
  onChange,
}: {
  enabled: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <SettingRow title="联网搜索" description="仅影响当前对话">
      <Switch label="联网搜索" checked={enabled} onChange={onChange} />
    </SettingRow>
  )
}
```

## 按用途选择组件

| 场景                 | 推荐用法                                                                                                         | 已接入的示例                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 设置项选一个值       | [Select](docs/components/select.md) 用当前值和下箭头触发 Menu                                                    | 本局预设、后台模型、世界书状态、图标大小 |
| 按钮执行命令         | [Dropdown](docs/components/dropdown.md) 默认选完收起。需要自定义触发器时用 [Menu](docs/components/menu.md)       | 套用模板、人物卡排序和更多操作           |
| 同时开关多个选项     | Dropdown 传入 `selectedIds` 和 `closeOnSelect={false}`                                                           | 前台工具管理                             |
| 在浮层里操作多个控件 | [Popover](docs/components/popover.md) 保留独立的输入和焦点行为                                                   | 人物卡标签和同时满足开关                 |
| 操作结果与持续提示   | [Toast](docs/components/toast.md) 短暂反馈，[Alert](docs/components/alert.md) 保留需要回看的信息                 | 世界书保存和删除、开场预览               |
| 状态和键盘操作       | [StateDot](docs/components/statedot.md) 配合文字，[ShortcutKeys](docs/components/shortcutkeys.md) 展示已绑定按键 | 模型可用性、世界书条目排序               |
| 复制文本             | `await writeClipboard(text)` 返回成功与否，失败时展示原文供手动复制                                              | 人物卡名称、图标 JSX                     |

**Select 迁移**　原来的 `<option>` 子节点改为 `options` 数组，`onChange` 直接接收字符串标识。传入 `name` 可提交值。依赖浏览器原生多选、校验或重置行为的页面需要另行适配。

### 上游核对与边界

- 样式与组件均已对照 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（`web-styling`、`ui-radius`、`ui-primitives`、`ui-theme`、`ui-schedule`）与 [Seekbuddy 0.3.0](https://www.npmjs.com/package/@seekbuddy/dsh-ui/v/0.3.0) 逐项校准；`Pagination`、`ImageLightbox`、`Upload`、`DiffBlock`、`JsonTree`、`MarkdownText`、`RiskConfirmation` 等均已纳入导出并在组件页提供交互示例。
- `Textarea`、`SettingRow`、`PanelHeader`、`ListItem`、`Alert`、`Text` 等酒馆排版与组合控件继续在 `kit/src/components/` 中维护，普通删除用 `Dialog`，不可逆高风险确认用 `RiskConfirmation`。

## 本地运行

使用 Node.js 24、npm 和 Python 3。Python 只用于预览构建后的静态站点。

```sh
git clone https://github.com/timelic/dsh-tavern-ui-dumi.git
cd dsh-tavern-ui-dumi
npm ci
npm run build
npm run preview
```

打开 [本地手册](http://127.0.0.1:6007/)，也可以直接进入 [按钮](http://127.0.0.1:6007/components/button/) 或 [图标库](http://127.0.0.1:6007/components/icon/)。修改源码后重新执行 `npm run build`，刷新页面即可。静态站输出到 `dist/`，按域名根路径部署。

## 参与开发

1. 先查 [组件目录](docs/components/) 和 [组件包入口](kit/src/index.tsx)，确认能否复用现有实现。
2. 简单示例直接写在 Markdown 的 TSX 代码块里。涉及状态或多个文件的示例放进 [demos/](demos/)，在文档中引用。这样预览与可复制的代码来自同一个文件。
3. 保持 dumi 默认文档主题，将酒馆的组件样式维护在 `kit/src/components/*.module.css`，跨组件共享微样式维护在 [共享样式](kit/src/styles/shared.module.css) 中。涉及弹窗、焦点或页面布局时，用独立 iframe 验证。
4. 运行浏览器测试，检查示例渲染、图标复制、弹窗操作，以及桌面和手机宽度下的业务样板。

```sh
npx playwright install chromium  # 首次运行时安装
npm test
```

### 当前边界

这是独立的 dumi 试验项目。组件源码与合成数据从 `dsh-tavern-ui` 的 `d0a539c` 复制，两个项目不会自动同步。`@dsh-tavern/ui` 是本仓库的工作区包，保留了宿主入口，但本手册尚未接入酒馆生产运行时。

图标页使用 dumi 自动生成的 API 表格。dumi 2.4.59 对 Button 的转发引用和第三方类型只识别出 `ref` 与 `key`，因此按钮页单独维护常用参数表。

## 许可证

沿用 [GNU AGPL v3](LICENSE)。
