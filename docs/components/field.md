---
title: Field 表单域
order: 16
group:
  title: 表单输入
  order: 2
---

# Field 表单域

借鉴 Base UI `Field`：为单个输入控件统一提供标签、`?` 说明气泡（`help`）、辅助文案（`description`）与校验报错（`error`），并采用显式单控件绑定契约自动串联 `id` / `htmlFor` / `aria-describedby` / `aria-invalid` / `aria-required` 与 `disabled`。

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

`<Field>` 通过 `useField()` 上下文自动向 `Input`、`Textarea`、`SearchInput`、`Select`、`Combobox`、`Slider`、`NumberInput`、`ChipInput`、`ColorPicker`、`Switch`、`Checkbox` 等内置控件透传 `id`、`aria-labelledby`、`aria-describedby`、`aria-invalid`、`aria-required` 与 `disabled`；直接子元素为原生表单元素（`<input>` / `<textarea>` / `<select>` / `<button>`）或上游 `Input` 时会自动绑定并保留子元素显式 `id`。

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

## 嵌套主控件与辅助控件隔离

当 `<Field>` 内存在布局容器或多个交互元素（如主输入框 + 重置按钮 / 辅助搜索框）时：

- 用 `<Field.Control>` 包裹**唯一主控件**（原生元素、自定义控件或 `(props) => ReactNode` 渲染函数），使其绑定字段 `id`、`aria-describedby`、`aria-invalid`、`aria-required` 与 `disabled`；
- 用 `<Field.Reset>` 包裹同级辅助控件或浮层子控件（例如 `SearchInput`、`Popover` 内输入），将其上下文重置为 `null`，避免误继承主控件的 `id` 与校验状态；
- 需要为嵌套控件指定自定义 `id` 时，直接传在 `<Field id="...">` 上，由上下文统一同步给 `<label htmlFor>` 与主控件。

```tsx
import React from 'react'
import { Button, Field, Inline, Input } from '@dsh-tavern/ui'

export default function NestedControlDemo() {
  const [keyword, setKeyword] = React.useState('灯塔')
  const error = !keyword.trim() ? '主关键词不能为空' : undefined

  return (
    <Field
      id="primary-keyword"
      label="主关键词"
      required
      description="仅 Field.Control 内的主输入框接收标签与校验状态，辅助控件通过 Field.Reset 隔离。"
      error={error}
    >
      <Inline gap={8}>
        <Field.Control>
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </Field.Control>
        <Field.Reset>
          <Button variant="outline" onClick={() => setKeyword('灯塔')}>
            重置
          </Button>
        </Field.Reset>
      </Inline>
    </Field>
  )
}
```

## API

### Field

| 参数        | 说明                                                                 | 类型        | 默认值  |
| ----------- | -------------------------------------------------------------------- | ----------- | ------- |
| label       | 字段标题，自动通过 `htmlFor` 与 `useField().labelId` 绑定主控件       | `string`    | 必填    |
| help        | 标题旁的 `?` 说明气泡内容                                            | `ReactNode` | —       |
| description | 控件下方的辅助说明，自动合入 `aria-describedby`                      | `ReactNode` | —       |
| error       | 校验错误提示；传入时自动标记 `data-invalid` / `aria-invalid` 与错误关联 | `ReactNode` | —       |
| required    | 是否必填（展示 `*` 并透传 `aria-required`）                          | `boolean`   | `false` |
| disabled    | 是否禁用（通过上下文与属性透传给主控件）                             | `boolean`   | `false` |
| extra       | 标题行右侧附注（如字数统计或重置按钮，不继承字段上下文）             | `ReactNode` | —       |
| id          | 自定义控件 ID（默认自动生成；直接子控件显式 `id` 优先，嵌套控件建议传在此处） | `string`    | —       |

### Field.Control / Field.Reset / useField

| 成员            | 说明                                                                                          |
| --------------- | --------------------------------------------------------------------------------------------- |
| `Field.Control` | 显式声明嵌套或自定义主控件（支持包裹元素或 `(props) => ReactNode` 渲染函数）                  |
| `Field.Reset`   | 将子树内的 `Field` 上下文重置为 `null`，用于隔离辅助或浮层子控件                               |
| `useField()`    | 读取当前字段上下文（`id`、`labelId`、`descriptionId`、`errorId`、`describedBy`、`invalid`、`disabled`、`required`），不在 `<Field>` 内时返回 `null` |
