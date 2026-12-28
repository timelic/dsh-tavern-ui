---
title: 开发避坑与样式边界
order: 5
group:
  title: 实战与避坑
  order: 2
---

# 开发避坑与样式边界

以下条目全部来自 `@dsh-tavern/ui` 与 DSH Tavern 真实开发、样式排查和桌面/移动端真机验收中踩过的坑。开发新功能或排查样式异常时，建议优先对照这份清单。

---

## 1. 宿主侧栏容器默认 `0px` 内边距

- **现象**：本地预览看起来边距舒适，进真实 DSH 桌面端侧栏后内容全部贴边；或者某些页面变成双倍边距。
- **原因**：真实 DSH 桌面端侧栏挂载容器 `padding` 为 `0px`。如果在本地测试壳里随手给 `main` 加了 `padding: 16px`，会掩盖页面自身缺少外框的问题。
- **推荐方案**：
  - 所有侧栏主页面与子页面一律用 `<PanelPage>` 包裹（自带 `16px 16px 20px` 边距、`gap: 12px` 与统一画布底）。
  - 测试与截图脚本的外层挂载容器保持 `padding: 0; height: 100%;`，还原真实宿主环境。

---

## 2. 340px 窄栏的真实可用宽度不足 280px

- **现象**：按 390px 手机视口调好的横排设置项或双按钮组，在桌面端 340px 侧栏里被挤扁、竖排折字或输入框掉行。
- **原因**：340px 侧栏扣除画布左右边距（`32px`）、分组卡片内边距（`24–28px`）与滚动条后，分组内部实际可用宽度不足 `280px`。
- **推荐方案**：
  - 按**容器实际可用宽度**（`@container`）而非视口宽度评估排版。
  - 短控件与极短文本保留水平 `SettingRow`，长文本/双模型路由/多控件组合显式传 `layout="vertical"`。
  - 在亮色 `390px` 与暗色 `340px` 两种宽度下同时检查，避免只看宽屏。

```tsx
import React from 'react'
import { Input, Section, Segmented, Select, SettingRow, Stack, Switch, Textarea } from '@dsh-tavern/ui'

export default function NarrowWidthDemo() {
  const [width, setWidth] = React.useState('340')
  const [enabled, setEnabled] = React.useState(true)
  const [model, setModel] = React.useState('chat')

  return (
    <Stack gap={12}>
      <Segmented
        value={width}
        onChange={setWidth}
        options={[
          { value: '340', label: '340px 窄侧栏' },
          { value: '480', label: '480px 宽侧栏' },
        ]}
      />
      <div style={{ width: Number(width), maxWidth: '100%' }}>
        <Section title="窄栏排版验证" variant="settings">
          <SettingRow title="自动保存">
            <Switch label="自动保存" checked={enabled} onCheckedChange={setEnabled} />
          </SettingRow>
          <SettingRow title="玩家称呼">
            <Input aria-label="玩家称呼" defaultValue="沈砚" />
          </SettingRow>
          <SettingRow title="对话模型">
            <Select
              label="对话模型"
              value={model}
              onValueChange={setModel}
              options={[
                { value: 'chat', label: 'DeepSeek Chat' },
                { value: 'reasoner', label: 'DeepSeek Reasoner' },
              ]}
            />
          </SettingRow>
          <SettingRow title="长提示词（显式 vertical 满宽）" layout="vertical">
            <Textarea aria-label="长提示词" rows={2} defaultValue="在 340px 窄栏下也能 100% 满宽对齐，不悬空。" />
          </SettingRow>
        </Section>
      </div>
    </Stack>
  )
}
```

---

## 3. 不要在 `ListItem` 的 `leading` 中放可点击控件

- **现象**：点击列表行左侧的勾选框或开关时，同时误触了整行点击事件，且控制台报 HTML 嵌套警告（`<button>` 内嵌套交互元素）。
- **原因**：`ListItem` 内部结构为 `<button>{leading}{copy}</button>{trailing}`，`leading` 位于主触发按钮内部。
- **推荐方案**：需要左侧勾选框时，将 [`Checkbox`](/components/checkbox) 作为 `ListItem` 的**兄弟元素**，用 `<Inline wrap={false}>` 并排包裹。

```tsx
import React from 'react'
import { Checkbox, Inline, List, ListItem, Stack, Text } from '@dsh-tavern/ui'

export default function ListItemCheckboxDemo() {
  const [checked, setChecked] = React.useState(false)
  const [eventLog, setEventLog] = React.useState('分别点击左侧勾选框与右侧列表项，观察事件互不干扰')

  return (
    <Stack gap={10}>
      <List>
        <Inline gap={8} align="center" wrap={false}>
          <Checkbox
            label="选择夜航来信"
            checked={checked}
            onCheckedChange={(next) => {
              setChecked(next)
              setEventLog(`仅触发 Checkbox：${next ? '已勾选' : '已取消'}`)
            }}
          />
          <ListItem
            title="夜航来信"
            description="点击整行打开详情，不触发左侧勾选"
            onClick={() => setEventLog('仅触发 ListItem：打开「夜航来信」详情')}
          />
        </Inline>
      </List>
      <Text variant="caption" tone="secondary" role="status">
        {eventLog}
      </Text>
    </Stack>
  )
}
```

---

## 4. CSS `@layer` 分层与禁止半吊子混搭旧样式

- **现象**：把旧页面里的一个 `<button>` 换成组件库 `<Button>` 后，原本依赖旧 CSS `display: none` 或 `font-size: 0` 控制的桌面/手机显隐规则突然失效，按钮全部错位。
- **原因**：
  - 宿主通过 `@layer dsh.host, dsh.legacy, dsh.tokens, dsh.base, dsh.primitives` 隔离样式，`dsh.primitives` 优先级高于 `dsh.legacy`。
  - **未分层（unlayered）的普通声明永远优先于任何 `@layer` 内的普通声明**；而 `!important` 声明的层优先级则刚好相反。
- **推荐方案**：
  - **不要**在依赖旧 CSS 响应式显隐的同一元素上直接替换组件库控件而不删旧规则。改造这类区域时，应拆清组件职责（如纯图标用 `IconButton`、响应式显隐用组件状态/容器查询），并同步删除对应旧 CSS。
  - **不要**通过全局重置或给组件库整体提权来解决局部样式冲突，先定位计算样式的真实来源与所在层。

---

## 5. 宿主 `corner-shape: superellipse(1.5)` 与圆角保护

- **现象**：在 DSH 0.3.0+ 桌面端，明明写了 `border-radius: 9999px`，`Switch` 轨道和圆形滑块却变成了略方的超椭圆。
- **原因**：DSH 宿主主题的 `corner-shape.css` 在支持的浏览器中对所有元素设置了未分层的 `corner-shape: superellipse(1.5)`，覆盖了分层内的默认圆角表现。
- **推荐方案**：
  - 常规按钮、输入框和卡片的曲线继续跟随宿主，保持原生融合感。
  - 必须保持正圆或标准胶囊形态的部件（如 `Switch` 轨道/滑块、圆形指示点）已在组件库内通过 `corner-shape: round !important` 定点保护，业务侧无需重复 hack。

---

## 6. 暗色模式对比度陷阱（务必亮暗双测）

- **现象**：浅色模式下一切清晰，切到暗色模式后开关滑块变黑、徽标或行内代码融进背景看不清。
- **原因**：把表面色、文本色或背景色令牌用错层级（例如把中性表面绑到极接近底色的 `--dsh-ui-surface`，或把滑块绑到暗色下会反转的底色变量）。
- **推荐方案**：
  - `Switch` 圆形滑块在暗色模式下保持纯白 `#ffffff`。
  - 中性徽标（`Badge`）、次级表面高亮、空态图标底色和行内代码底色使用半透明提亮层 `--dsh-ui-hover`。
  - 任何自定义局部样式都使用 `--dsh-ui-*` 语义令牌，禁止写死浅色十六进制色值。

---

## 7. 浮层 `z-index`、挂载位置与 `Esc` 关闭顺序

- **现象**：在旧弹窗内部点开 `Select` 或 `Dropdown`，菜单被遮罩层挡住点不到；或者按 `Esc` 时连带把外层弹窗一起关掉了。
- **原因**：旧弹窗遮罩可能位于 `z-index: 10000`；浮层默认通过 `Portal` 挂到 `document.body`，若层级低于遮罩或未接入统一的 `OverlayStack` 栈管理就会冲突。
- **推荐方案**：
  - 保持 `--dsh-z-popover-top` 高于宿主旧弹窗遮罩（`10010 > 10000`）。
  - 统一使用组件库的 `Dialog`、`Sheet`、`Select`、`Dropdown`、`Popover`，自动接入 `OverlayStack`：按 `Esc` 永远先关闭最上层浮层，并把焦点准确归还触发按钮。

---

## 8. 触屏与鼠标命中区：看指针类型，不看窗口宽度

- **现象**：桌面端把窗口拉窄（≤1023px）时，所有工具栏图标按钮突然膨胀到 40px+，导致单行工具栏撑爆换行。
- **原因**：用视口宽度（如 `max-width: 1023px`）代替真实触屏检测，误伤了桌面端窄窗口/侧栏的鼠标用户。
- **推荐方案**：
  - 桌面鼠标窄栏保持 `28px` / `32px` 紧凑比例；触屏命中区（≥40–44px）由组件库通过 `@media (pointer: coarse)` 统一放大。
  - 测试时分别验证「340px 鼠标窄栏」与「`hasTouch: true` 真实触屏」两种场景。

---

## 9. 常驻 iframe 与折叠草稿保留

- **现象**：切换标签页后，状态栏常驻 iframe 被卸载重建导致内部状态丢失；或者折叠再展开一个编辑分组后，刚输入的未保存内容没了。
- **推荐方案**：
  - 绑定外部常驻 DOM / iframe 面板时，通过 `Tabs.items[].panelId` 关联外部面板由宿主控制显隐，避免渲染空 `tabpanel` 导致引用丢失。
  - 编辑页的折叠分组使用 `Section` 的 `keepMounted`，折叠时保留子树状态与草稿，确保用户不丢输入。

---

## 10. `Section variant="settings"` 内不要多套一层 `Stack` 或 `div`

- **现象**：设置卡片外框正常，但里面的多个 `SettingRow` 之间**没有行间分割线**，且行间距偏松、不够紧凑。
- **原因**：`Section(variant="settings")` 使用直接子元素选择器 `.group > * + *` 为相邻设置行绘制 `border-top` 分割线。如果在中间多包了一层 `<Stack>` 或 `<div>`，`.group` 下面只剩 1 个直接子节点，分割线规则匹配不到内部行，且 `<Stack>` 默认的 `gap` 会把行距拉松。
- **推荐方案**：将多个 `SettingRow` 直接作为 `Section` 的子节点（需要分组返回时使用 `React.Fragment` `<>...</>`，不要用 `Stack` 或额外 `div` 包裹）。

---

## 11. 不要用 `Popover + Stack + Button` 手拼下拉菜单

- **现象**：下拉菜单外框留白过大、菜单项文字居中、行高和字重像普通按钮而不是菜单、缺少勾选 `✓` 与方向键导航；在移动端触屏命中区也与标准菜单不一致。
- **原因**：`Popover` 面向自由表单/筛选面板，自带较大的内容内边距；而 `Button(variant="ghost")` 默认文字居中、按按钮视觉设计，与 `Menu` 的左对齐、紧凑外边距（`4px`）、单行 `32px`（触屏 `44px`）和右侧勾选态完全不同。
- **推荐方案**：
  - **纯命令列表或单选筛选菜单**：直接使用 [`Dropdown`](/components/dropdown)（通过 `items`、`dense`、`selectedId`、`danger` 声明），自动对齐 `Menu` 几何、键盘导航、焦点归还与触屏高度。
  - **带复合头部的菜单**（例如上方有 `Segmented` 正/倒序切换或搜索输入框，下方接选项列表）：才使用 `Popover`，并去掉外层冗余内边距，下方菜单项使用标准左对齐菜单行几何与右侧 `✓`，不要塞入居中 `Button`。

```tsx
import React from 'react'
import { Dropdown, Icon, Inline, Stack, Text } from '@dsh-tavern/ui'

export default function StandardMenuGeometryDemo() {
  const [filter, setFilter] = React.useState('all')
  const [log, setLog] = React.useState('当前筛选：全部')

  return (
    <Stack gap={10}>
      <Inline gap={8} align="center">
        <Dropdown
          iconOnly
          size="sm"
          variant={filter !== 'all' ? 'soft' : 'ghost'}
          label="按启用状态筛选"
          icon={<Icon name="filter" size={14} />}
          dense
          selectedId={filter}
          items={[
            { id: 'all', label: '全部 · 12' },
            { id: 'enabled', label: '已启用 · 9' },
            { id: 'disabled', label: '已停用 · 3' },
          ]}
          onSelect={(id) => {
            setFilter(id)
            setLog(`已切换筛选：${id}`)
          }}
        />
        <Dropdown
          size="sm"
          variant="secondary"
          dense
          label="更多"
          items={[
            { id: 'edit', label: '编辑正文' },
            { id: 'compact', label: '压缩上下文' },
            { id: 'rollback', label: '回退本轮', danger: true },
          ]}
          onSelect={(id) => setLog(`已触发菜单命令：${id}`)}
        />
      </Inline>
      <Text variant="caption" tone="secondary" role="status">
        {log}
      </Text>
    </Stack>
  )
}
```

---

## 12. 核心 API 契约与局部文案覆盖速查

为了减少调用心智负担，组件库对事件回调与文案覆盖做了统一约定：

| 控件家族 | 标准受控/非受控契约 | 说明 |
| --- | --- | --- |
| **值控件**（`Select`、`Combobox`、`Slider`、`NumberInput`、`ChipInput`、`ColorPicker`） | `value` / `defaultValue` / `onValueChange(next)` | `NumberInput` 额外提供提交回调 `onValueCommitted`；取消（`Esc`）与无效输入不触发提交 |
| **布尔控件**（`Switch`、`Checkbox`） | `checked` / `defaultChecked` / `onCheckedChange(checked)` | 保留 `onChange` 废弃兼容回退；新代码统一使用 `onCheckedChange` |
| **原生文本输入**（`Input`、`SearchInput`、`Textarea`） | 原生 `onChange(event)` + `forwardRef` | 贴近原生 DOM 习惯，不造冲突回调 |
| **浮层**（`Dialog`、`Sheet`、`Popover`、`Dropdown`） | `open` / `defaultOpen` / `onOpenChange(open)` | 统一受控与非受控模式 |

### 局部文案覆盖（`TavernUIProvider`）

组件库开箱默认使用中文常量 `zhCN`，无需外层 Provider。需要局部或整树替换默认交互/无障碍文案（如「重试」「关闭提示」）时，用 `TavernUIProvider` 传入 `locale` 即可，优先级固定为：**组件显式属性 > 内层 Provider > 外层 Provider > 默认 `zhCN`**。

```tsx
import React from 'react'
import { FailureNotice, Stack, TavernUIProvider, Text } from '@dsh-tavern/ui'

export default function LocaleOverrideDemo() {
  const [log, setLog] = React.useState('点击下方重试按钮观察文案优先级')

  return (
    <TavernUIProvider locale={{ retry: '重新加载' }}>
      <Stack gap={10}>
        <FailureNotice message="读取列表失败（继承 Provider 文案）" onRetry={() => setLog('触发：重新加载')} />
        <FailureNotice
          message="读取缓存失败（组件显式属性优先于 Provider）"
          retryLabel="立即刷新"
          onRetry={() => setLog('触发：立即刷新')}
        />
        <Text variant="caption" tone="secondary" role="status">
          {log}
        </Text>
      </Stack>
    </TavernUIProvider>
  )
}
```
