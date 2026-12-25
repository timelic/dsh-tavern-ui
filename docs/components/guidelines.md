---
title: 使用与迁移约束
order: 2
group:
  title: 设计规范
  order: 0
---

# 使用与迁移约束

本页提炼自 DeepSeek Harness 官方样式规范（`web-styling`、`ui-radius` 与 `ui-design-review-cases`），用于保证 `dsh-tavern` 与酒馆插件在接入 `@dsh-tavern/ui` 时，界面观感与交互习惯与 DSH 原生壳保持完全一致。

## 1. 组件选型速查

| 场景 | 正确选择 | 避免误用 |
| --- | --- | --- |
| 设置页独立分区卡片 | `Section variant="settings"`（R20、`0.5px` 描边、无投影） | 给普通设置卡加多层阴影 |
| 通用独立内容卡片 | `Card`（R16、`border: 0` + `--dsw-elevation-panel`） | 同时写 `border` 与 `box-shadow` 造成双描边 |
| 弹窗内子分组 | `Section variant="plain"` | 在 `Dialog` 里再嵌套圆角卡片 |
| 局部读取失败可重试 | `FailureNotice` + `useRetryNotice`（保留已有数据） | 整页白屏或仅弹瞬时 Toast 后消失 |
| 持续提示 vs 瞬时反馈 | 需回看的用 `Alert`；1–3 秒短暂结果用 `Toast` / `useMessage` | 把等待中/进行中状态放进 `Toast` |
| 普通删除 vs 不可逆清空 | 普通删除用 `Dialog tone="warning"`；清空/覆盖用 `RiskConfirmation` | 给普通删除加繁琐复选框，或给高危清空缺少勾选把关 |
| 标签、开关与视图切换 | 只读微型标用 `Badge` / `StatusBadge`；多选筛选用 `Pill`；互斥面板用 `SegmentedControl` / `SegmentedTabs`；下划线页签用 `Tabs` | 用 `Badge` 绑定 `onClick`，或用一组 `Pill` 做互斥 Tab |
| 短草稿 vs 多行正文 | 回车保存的短指令/备注用 `InlineEditor`；世界书正文用 `Textarea` | 用单行 `Input` 编辑会换行的文本 |

## 2. 酒馆存量体系 → `@dsh-tavern/ui` 迁移对照表

将 `dsh-tavern` 历史多套控件统一收口时，按以下 1 对 1 映射替换：

| 酒馆历史存量 | 统一替换目标 | 备注 |
| --- | --- | --- |
| 4 套弹窗（`Modal` / `ConfirmDialog` / `askTavernText` / 高危确认） | `Dialog`、`ConfirmDialog`、`PromptDialog`、`RiskConfirmation` | 均基于 DSH 原生 `Modal`，支持异步提交态与安全焦点归还 |
| 6 套浮层定位（`FloatingPanel` / `popoverPlace` / `inlinePlace` 等） | `Popover`、`Dropdown`、`Menu`、`ContextMenu`、`HelpTip`、`Tooltip` | 全部共用 `useFloating` / `computeFloatingPosition` 与 Top Layer `popover` |
| 5 套设置页与表单行（`InlineField` / `DshFieldRow` / `SwitchRow` 等） | `Section(variant="settings")`、`SettingRow(help)`、`Field`、`Slider`、`NumberInput`、`ChipInput`、`Combobox`、`ColorPicker`、`InlineAdd` | 表单无障碍由 `Field` 统一串联，设置项说明统一用 `help` |
| 7 套手写 SVG 图标表 | `Icon` 与 `@dsh-tavern/ui/icons` | 与 DSH 宿主共享同一套图标原语 |
| 8 套 Tab 与分段切换 | `Tabs`、`SegmentedTabs`、`SegmentedControl` | 下划线页签用 `Tabs`，互斥视图切分用 `Segmented*` |
| 3 套通知与加载/报错态 | `Toast` / `useMessage`、`Alert`、`FailureNotice`、`ErrorBoundary`、`PanelSkeleton`、`Progress` / `Meter` | 局部渲染崩溃由 `ErrorBoundary` 兜底为 `FailureNotice` |
| 25+ 断点与 4 套 JS 视口判定 | `BREAKPOINTS` 与 `useViewport()` | 统一三档：`phone < 768`、`tablet 768–1023`、`desktop >= 1024` |
| 宿主样式分层注入 | `@dsh-tavern/ui/host` 导出 `layeredCss` / `wrapLayer('dsh.primitives')` | 直接落入酒馆 `@layer dsh.primitives`，零 `!important` |

## 3. 组件分层与统一 API 契约

### 导出分层

`@dsh-tavern/ui` 按职责分为四层，新增或改造能力时优先复用上游层，再考虑扩展下层：

| 分层 | 代表导出 | 职责与宿主行为 |
| --- | --- | --- |
| **DSH / Seekbuddy 上游原语** | `Button`、`Input`、`Menu`、`MenuSurface`、`Dialog`、`Switch`、`Checkbox`、`Tooltip`、`HoverCard`、`DisclosureRow`、`RiskConfirmation`、`Card`、`Tabs`、`Upload`、`DatePicker` | 与 DSH 宿主保持 1:1 映射；宿主模式（`@dsh-tavern/ui/host`）直接复用 `@deepseek-ai/dsh-client-ui-primitives` |
| **Tavern 核心原语与表单控件** | `Icon`、`IconButton`、`SearchInput`、`Textarea`、`Select`、`Dropdown`、`Popover`、`Field`、`Slider`、`NumberInput`、`ChipInput`、`Combobox`、`ColorPicker`、`InlineAdd`、`ContextMenu`、`HelpTip`、`Avatar`、`Progress`、`Meter`、`Skeleton`、`Alert`、`Text`、`Stack`/`Inline`/`Grid`/`Divider` | 补齐酒馆高频交互与无障碍表单控件，样式拆分在 `kit/src/components/*.module.css` 与 `kit/src/styles/shared.module.css` |
| **业务组合模式** | `Section`、`SettingRow`、`PanelHeader`、`ListItem`、`ConfirmDialog`、`PromptDialog`、`FailureNotice`、`ErrorBoundary`、`PanelSkeleton` | 沉淀设置页、列表行、确认弹窗、局部失败重试与骨架屏等酒馆复用模式 |
| **Hooks 与设计令牌** | `useControllableState`、`useFloating`、`computeFloatingPosition`、`useViewport`、`BREAKPOINTS`、`useField`、`useContextMenu`、`useListReorder`、`useRetryNotice`、`tokens`、`DSH_FONT_SIZE_SPECS` | 统一受控/非受控状态、Top Layer 浮层定位、视口断点、表单上下文与类型化令牌 |

### 统一 API 契约

- **值变更回调**：自定义值与复合控件（`Select`、`Combobox`、`Slider`、`NumberInput`、`ChipInput`、`ColorPicker`）统一提供 `onValueChange(nextValue)` 直接传出新值（`Select` 同时保留 `onChange` 兼容别名）；原生输入包装（`Input`、`SearchInput`、`Textarea`）的 `onChange` 保持原生 `ChangeEvent` 语义。
- **展开 / 收起受控三件套**：浮层与可折叠组件（`Popover`、`Select`、`Dropdown`、`Combobox`、`ColorPicker`、`HelpTip`、`Section`）统一支持 `open` / `defaultOpen` / `onOpenChange`（底层共享 `useControllableState`），并在展开态同步输出 `data-open` 属性。
- **`<Field>` + `useField()` 无障碍串联**：`<Field>` 通过上下文向内部表单控件（`SearchInput`、`Textarea`、`Select`、`Combobox`、`Slider`、`NumberInput`、`ChipInput`、`ColorPicker`）与原生输入自动注入 `id`、`aria-labelledby`、`aria-describedby`、`aria-invalid`、`aria-required` 与 `disabled`，避免重复传入 `label` 或手写错误绑定。
- **`forwardRef` 与 `...rest` 透传**：基础与表单组件统一通过 `forwardRef` 暴露主交互元素 `ref`，并支持透传 `data-*`、`aria-*` 及原生事件属性。
- **`Select` vs `Combobox` 选型边界**：选项数较少（约 ≤ 12 项）、用于设置行内选择或需要原生表单提交与重置（`name` / `<form>` reset）时选用 `Select`；选项量大（多供应商模型、音色、字体、世界书列表）、需要常驻搜索框、关键字检索（`keywords`）或一键清空（`clearable`）时选用 `Combobox`。两者统一支持 `label`、`onValueChange`、`{ value, label }` 选项格式、`open`/`defaultOpen`/`onOpenChange` 与 `emptyText`。

## 4. 样式硬约束（DSH Review 基线）

- **颜色零字面量**：组件样式只消费 `--dsw-alias-*` 语义变量（或 `tokens` 常量），禁止手写十六进制、RGB、`white`/`black` 或静态色板 `--dsw-static-*`。
- **发丝线与圆角尺度**：中性平面边框与分割线一律 `0.5px`（`var(--dsh-hairline-width, 0.5px)`），状态色边框与虚线保持 `1px`。圆角严格落在 `4 / 8 / 12 / 16 / 20 / 28px` 六档（`--dsw-radius-xs` 至 `panel`）；正圆与胶囊（`50%` / `999px`）必须配对 `corner-shape: round`。
- **字重与字号**：业务 CSS 字重不超过 `500`，用字号与前景色阶表达主次；触摸输入（`@media (pointer: coarse)`）下文本框字号不低于 `16px`。
- **悬停与焦点**：所有 `:hover` 必须包在 `@media (hover: hover)` 内；焦点环使用 `--dsw-focus-ring-width` / `--dsw-focus-ring-color`，自动聚焦与 `Esc` 回焦使用上游 `focusWithoutRing`。

## 5. 容器与反馈分层示例

```tsx
import React from 'react'
import { Alert, FailureNotice, Section, SettingRow, Stack, StatusBadge, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [autoSave, setAutoSave] = React.useState(true)
  const [retrying, setRetrying] = React.useState(false)

  return (
    <Stack gap={16}>
      <Section title="DSH 官方设置卡片（R20 无投影）" variant="settings">
        <SettingRow title="自动保存草稿" description="每 30 秒写入本地预览存储">
          <Switch label="自动保存草稿" checked={autoSave} onChange={setAutoSave} />
        </SettingRow>
        <SettingRow title="后台模型连接">
          <StatusBadge tone="success">已连接</StatusBadge>
        </SettingRow>
      </Section>

      <Alert tone="info">持续需要回看的规则说明使用 Alert，不打断当前操作。</Alert>

      <FailureNotice
        message="读取远程预设目录超时，当前仍保留本地缓存列表"
        retryLabel="重试"
        retryBusy={retrying}
        onRetry={() => {
          setRetrying(true)
          window.setTimeout(() => setRetrying(false), 600)
        }}
      >
        保留已有可见数据、在局部提供原位转圈重试，是 DSH 推荐的失败恢复方式。
      </FailureNotice>
    </Stack>
  )
}
```
