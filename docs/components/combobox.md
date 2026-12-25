---
title: Combobox 可搜索选择
order: 13
group:
  title: 表单输入
  order: 2
---

# Combobox 可搜索选择

当选项数量较多（如多供应商模型、TTS 音色库、字体或世界书列表）时，使用 `Combobox` 替代普通 `Select`。浮层复用 DSH `MenuSurface`，内置 `SearchInput` 实时过滤、分组标题、禁用原因说明与完整键盘导航。

## 按供应商分组选择模型

```tsx
import React from 'react'
import { Combobox, Section, SettingRow, type ComboboxOption } from '@dsh-tavern/ui'

const MODELS: ComboboxOption[] = [
  { value: 'deepseek-chat', label: 'DeepSeek Chat', group: 'DeepSeek', description: '日常对话与叙事推荐' },
  { value: 'deepseek-reasoner', label: 'DeepSeek Reasoner', group: 'DeepSeek', description: '复杂设定推演与精修' },
  { value: 'claude-sonnet', label: 'Claude Sonnet', group: 'Anthropic', description: '长文描写细腻' },
  { value: 'legacy-base', label: 'Legacy Base', group: '其他', description: '不支持工具调用', disabled: true },
]

export default function Demo() {
  const [model, setModel] = React.useState('deepseek-chat')

  return (
    <Section title="模型路由" variant="settings">
      <SettingRow title="后台精修模型" description="支持按名称、供应商或说明关键字搜索">
        <Combobox
          label="后台精修模型"
          options={MODELS}
          value={model}
          clearable
          searchPlaceholder="搜索模型或供应商…"
          onValueChange={setModel}
        />
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数              | 说明                   | 类型                           | 默认值         |
| ----------------- | ---------------------- | ------------------------------ | -------------- |
| label             | 控件无障碍名称         | `string`                       | 必填           |
| options           | 选项列表（支持 `group`、`description`、`disabled`） | `ComboboxOption[]` | 必填 |
| value             | 受控选中值             | `string`                       | —              |
| defaultValue      | 非受控初始值           | `string`                       | `''`           |
| onValueChange     | 选中值变化回调         | `(value: string) => void`      | —              |
| placeholder       | 未选择时占位文案       | `string`                       | `'请选择'`     |
| searchPlaceholder | 搜索框占位文案         | `string`                       | `'搜索选项…'`  |
| emptyText         | 无匹配结果提示         | `string`                       | `'没有匹配的选项'` |
| clearable         | 是否允许一键清空       | `boolean`                      | `false`        |
| size              | 尺寸                   | `'sm' \| 'md'`                 | `'md'`         |
| disabled          | 禁用状态               | `boolean`                      | `false`        |
