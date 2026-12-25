---
title: Select 下拉选择
order: 4
group:
  title: 表单输入
  order: 2
---

# Select 下拉选择

参照 DSH `RuleSelectRow` 与 `DateField` 实现，底层复用 DSH `Menu`。支持设置行无描边（`ghost`）、工具栏描边（`outline`）、分组标题、选项说明、内置搜索与表单重置。

> **与 `Combobox` 的边界**：选项较少（约 ≤ 12 项）、侧重设置行内选择或需要原生表单提交与 `<form>` 重置时使用 `Select`；多供应商模型、音色、字体等需要常驻搜索框、关键字匹配（`keywords`）或一键清空（`clearable`）的大列表请使用 [Combobox](/components/combobox)。两者共享统一的 `label`、`onValueChange`、`{ value, label }` 选项格式、`open`/`defaultOpen`/`onOpenChange` 与 `emptyText` 契约，并在 `<Field>` 内自动串联无障碍属性。

## 设置行内选择

```tsx
import React from 'react'
import { Select, SettingRow } from '@dsh-tavern/ui'

export default function Demo() {
  const [level, setLevel] = React.useState('auto')
  return (
    <SettingRow title="推理强度">
      <Select
        aria-label="推理强度"
        value={level}
        onChange={setLevel}
        options={[
          { id: 'auto', label: '模型默认' },
          { id: 'high', label: '高' },
          { id: 'low', label: '低' },
        ]}
      />
    </SettingRow>
  )
}
```

## 表单与不可用状态

聚焦后按 ↓ 展开菜单，按 Esc 返回。重置表单会恢复非受控字段的初始值。

```tsx
import React from 'react'
import { Button, Select, SettingRow, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <form>
      <Stack gap={4}>
        <SettingRow title="候选项数量">
          <Select name="count" aria-label="候选项数量" defaultValue="4" options={['2', '4', '6']} />
        </SettingRow>
        <SettingRow title="后台模型" description="尚未配置可用模型">
          <Select
            aria-label="后台模型"
            placeholder="暂无可用模型"
            options={[{ id: 'old', label: '已停用', disabled: true }]}
          />
        </SettingRow>
        <Button type="reset" variant="outline">
          重置表单
        </Button>
      </Stack>
    </form>
  )
}
```

## 可搜索、分组与带说明的选项

选项较多时开启 `searchable` 与 `maxVisibleRows`，并通过 `group` 和 `description` 呈现清晰层级（如模型、预设或世界书选择）。

```tsx
import React from 'react'
import { Select, SettingRow, Section } from '@dsh-tavern/ui'

const modelOptions = [
  { id: 'deepseek-chat', label: 'DeepSeek Chat', description: '日常对话与叙事推荐', group: 'DeepSeek' },
  { id: 'deepseek-reasoner', label: 'DeepSeek Reasoner', description: '深度推理与长文规划', group: 'DeepSeek' },
  { id: 'claude-sonnet', label: 'Claude Sonnet', description: '细腻角色扮演', group: '其他模型' },
  { id: 'gpt-4.1', label: 'GPT-4.1', description: '均衡通用能力', group: '其他模型' },
  { id: 'gemini-2.5', label: 'Gemini 2.5 Pro', description: '超长上下文窗口', group: '其他模型' },
]

export default function Demo() {
  const [model, setModel] = React.useState('deepseek-chat')
  return (
    <Section title="模型选择">
      <SettingRow title="主对话模型" description="支持按名称、说明或分组实时搜索">
        <Select
          variant="outline"
          aria-label="主对话模型"
          value={model}
          options={modelOptions}
          searchable
          searchPlaceholder="搜索模型…"
          maxVisibleRows={6}
          onChange={setModel}
        />
      </SettingRow>
    </Section>
  )
}
```

## 描边变体、尺寸与通栏宽度

```tsx
import React from 'react'
import { Inline, Select, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [scope, setScope] = React.useState('全部')
  const [preset, setPreset] = React.useState('叙事预设')
  return (
    <Stack gap={12}>
      <Inline gap={12}>
        <Select
          variant="outline"
          size="sm"
          align="start"
          aria-label="状态筛选"
          value={scope}
          options={['全部', '常驻', '非常驻', '禁用']}
          onChange={setScope}
        />
        <Select
          variant="outline"
          size="md"
          align="start"
          aria-label="常规尺寸"
          value={preset}
          options={['默认预设', '叙事预设', '跑团预设']}
          onChange={setPreset}
        />
      </Inline>
      <Select
        variant="outline"
        fullWidth
        align="start"
        aria-label="通栏选择"
        value={preset}
        options={['默认预设', '叙事预设', '跑团预设']}
        onChange={setPreset}
      />
    </Stack>
  )
}
```

## API

| 参数              | 说明                                                                                  | 类型                                | 默认值         |
| ----------------- | ------------------------------------------------------------------------------------- | ----------------------------------- | -------------- |
| label             | 控件读屏名称（与 `aria-label` 等价；嵌套在 `<Field>` 内时可省略）                     | `string`                            | —              |
| aria-label        | 读屏名称（`label` 的原生属性形式）                                                    | `string`                            | —              |
| options           | 字符串，或带 `{ value, label }` / `{ id, label }` 及可选 `description`、`icon`、`group`、`disabled` 的对象数组 | `readonly SelectOption[]` | 必填 |
| value             | 受控选中项值                                                                          | `string`                            | —              |
| defaultValue      | 非受控初始值                                                                          | `string`                            | 首个可用项     |
| onValueChange     | 统一的值变化回调（推荐）                                                              | `(value: string) => void`           | —              |
| onChange          | 选中项变化回调（历史兼容别名，与 `onValueChange` 语义一致）                           | `(value: string) => void`           | —              |
| open              | 受控菜单展开状态                                                                      | `boolean`                           | —              |
| defaultOpen       | 非受控初始展开状态                                                                    | `boolean`                           | `false`        |
| onOpenChange      | 菜单展开状态变化回调                                                                  | `(open: boolean) => void`           | —              |
| variant           | `ghost` 用于设置行，`outline` 用于工具栏或表单                                        | `'ghost' \| 'outline'`              | `'ghost'`      |
| size              | 触发器高度（`md` 32px，`sm` 28px）                                                    | `'md' \| 'sm'`                      | `'md'`         |
| searchable        | 是否在菜单顶部启用内置搜索框                                                          | `boolean`                           | `false`        |
| searchPlaceholder | 搜索框占位文案                                                                        | `string`                            | `'搜索选项…'`  |
| emptyText         | 搜索无匹配时的空态文案（兼容旧参数 `emptyMessage`）                                   | `string`                            | `'没有匹配项'` |
| maxVisibleRows    | 限制菜单最大可见行数并开启滚动                                                        | `number`                            | —              |
| fullWidth         | 触发器是否撑满容器宽度                                                                | `boolean`                           | `false`        |
| name              | 表单提交字段名（配合 `<form>` 支持 `reset` 重置）                                     | `string`                            | —              |
| disabled          | 禁用控件（无可用项时自动禁用）                                                        | `boolean`                           | `false`        |
