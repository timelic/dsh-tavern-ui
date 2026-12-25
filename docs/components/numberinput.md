---
title: NumberInput 数字输入
order: 11
group:
  title: 表单输入
  order: 2
---

# NumberInput 数字输入

借鉴 Base UI `NumberField` 的步进与校验模型：支持 `−` / `+` 步进按钮、单位后缀（`unit`）、`ArrowUp` / `ArrowDown`（配合 `Shift` 为 10 倍步进）、`Esc` 放弃草稿以及自动范围夹取。

## 上下文与楼层配置

```tsx
import React from 'react'
import { NumberInput, Section, SettingRow } from '@dsh-tavern/ui'

export default function Demo() {
  const [depth, setDepth] = React.useState<number | null>(4)
  const [budget, setBudget] = React.useState<number | null>(2048)

  return (
    <Section title="世界书注入参数" variant="settings">
      <SettingRow title="插入深度" description="距离最新消息的楼层数">
        <NumberInput
          label="插入深度"
          value={depth}
          min={0}
          max={20}
          step={1}
          integer
          unit="层"
          onValueChange={setDepth}
        />
      </SettingRow>
      <SettingRow title="Token 预算" description="支持 Shift+↑/↓ 快速增减 10 倍步长">
        <NumberInput
          label="Token 预算"
          size="sm"
          value={budget}
          min={256}
          max={16384}
          step={256}
          integer
          unit="tok"
          onValueChange={setBudget}
        />
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数             | 说明                           | 类型                             | 默认值  |
| ---------------- | ------------------------------ | -------------------------------- | ------- |
| label            | 无障碍名称                     | `string`                         | 必填    |
| value            | 受控数值（允许 `null`）        | `number \| null`                 | —       |
| defaultValue     | 非受控初始值                   | `number \| null`                 | `null`  |
| min / max / step | 范围与步长                     | `number`                         | step `1`|
| integer          | 仅允许整数                     | `boolean`                        | `false` |
| allowEmpty       | 允许清空为 `null`              | `boolean`                        | `false` |
| unit             | 右侧单位后缀（如 `层`、`tok`） | `string`                         | —       |
| showStepper      | 是否显示 `−` / `+` 步进按钮    | `boolean`                        | `true`  |
| size             | 尺寸                           | `'sm' \| 'md'`                   | `'md'`  |
| onValueChange    | 合法输入或步进时触发           | `(value: number \| null) => void`| —       |
| onValueCommitted | 失焦、回车或点击步进时提交     | `(value: number \| null) => void`| —       |
