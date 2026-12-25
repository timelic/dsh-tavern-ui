---
title: Field 表单域
order: 16
group:
  title: 表单输入
  order: 2
---

# Field 表单域

借鉴 Base UI `Field`：为单个输入控件统一提供标签、`?` 说明气泡（`help`）、辅助文案（`description`）与校验报错（`error`），并自动串联 `id` / `htmlFor` / `aria-describedby` / `aria-invalid` / `aria-required`。

## 表单校验与嵌套说明

```tsx
import React from 'react'
import { Button, Field, Input, Stack, Textarea } from '@dsh-tavern/ui'

export default function Demo() {
  const [name, setName] = React.useState('林舟')
  const [intro, setIntro] = React.useState('')
  const [submitted, setSubmitted] = React.useState(false)

  const nameError = name.trim().length < 2 ? '角色名至少需要 2 个字符' : undefined
  const introError = submitted && !intro.trim() ? '请填写一句开场简介' : undefined

  return (
    <Stack gap={16}>
      <Field
        label="角色名称"
        required
        help="会显示在对话气泡与侧栏历史记录中。"
        description="支持中英文与常见符号，最多 24 字。"
        error={nameError}
      >
        <Input
          value={name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>

      <Field
        label="开场简介"
        required
        extra={`${intro.length} / 120`}
        error={introError}
      >
        <Textarea
          rows={3}
          maxLength={120}
          placeholder="例如：末班渡轮停航后的雨夜，灯塔值守人递来一杯热茶…"
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
        />
      </Field>

      <Button
        variant="primary"
        style={{ alignSelf: 'flex-start' }}
        onClick={() => setSubmitted(true)}
      >
        校验表单
      </Button>
    </Stack>
  )
}
```

## 串联复合表单控件

`<Field>` 通过 `useField()` 上下文自动向 `Select`、`Combobox`、`Slider`、`NumberInput`、`ChipInput`、`ColorPicker` 等复合控件透传 `id`、`aria-labelledby`、`aria-describedby`、`aria-invalid`、`aria-required` 与 `disabled`。子控件无需重复填写 `label`，报错时会自动标记 `data-invalid` / `aria-invalid` 并关联错误提示节点。

```tsx
import React from 'react'
import { Button, Field, Select, Slider, Stack } from '@dsh-tavern/ui'

export default function CompositeFieldDemo() {
  const [model, setModel] = React.useState('')
  const [temp, setTemp] = React.useState(0.8)
  const [checked, setChecked] = React.useState(false)

  const modelError = checked && !model ? '请选择一个模型后再继续' : undefined

  return (
    <Stack gap={16}>
      <Field
        label="目标模型"
        required
        description="无需在 Select 上重复传 label，Field 会自动建立无障碍关联。"
        error={modelError}
      >
        <Select
          variant="outline"
          fullWidth
          placeholder="请选择模型"
          value={model}
          onValueChange={setModel}
          options={[
            { value: 'deepseek-chat', label: 'DeepSeek Chat' },
            { value: 'deepseek-reasoner', label: 'DeepSeek Reasoner' },
          ]}
        />
      </Field>

      <Field label="采样温度" description="数值越高，台词风格越发散。">
        <Slider
          min={0}
          max={2}
          step={0.1}
          value={temp}
          showValue={(v) => v.toFixed(1)}
          onValueChange={setTemp}
        />
      </Field>

      <Button
        variant="outline"
        style={{ alignSelf: 'flex-start' }}
        onClick={() => setChecked(true)}
      >
        校验复合配置
      </Button>
    </Stack>
  )
}
```

## API

| 参数        | 说明                                                                 | 类型        | 默认值  |
| ----------- | -------------------------------------------------------------------- | ----------- | ------- |
| label       | 字段标题，自动通过 `htmlFor` 与 `useField().labelId` 绑定内部控件     | `string`    | 必填    |
| help        | 标题旁的 `?` 说明气泡内容                                            | `ReactNode` | —       |
| description | 控件下方的辅助说明，自动合入 `aria-describedby`                      | `ReactNode` | —       |
| error       | 校验错误提示；传入时自动标记 `data-invalid` / `aria-invalid` 与错误关联 | `ReactNode` | —       |
| required    | 是否必填（展示 `*` 并透传 `aria-required`）                          | `boolean`   | `false` |
| disabled    | 是否禁用（通过上下文与属性透传给内部控件）                           | `boolean`   | `false` |
| extra       | 标题行右侧附注（如字数统计或重置按钮）                               | `ReactNode` | —       |
| id          | 自定义控件 ID（默认自动生成）                                        | `string`    | —       |
