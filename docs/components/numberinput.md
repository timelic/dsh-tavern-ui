---
title: NumberInput 数字输入
order: 11
group:
  title: 表单输入
  order: 2
---

# NumberInput 数字输入

借鉴 Base UI `NumberField` 的步进与校验模型，同时区分**实时预览**与**持久化提交**语义：

- **实时预览（`onValueChange`）**：输入合法且在 `[min, max]` 范围内的数值、点击步进或方向键增减时立即触发；若编辑中按 `Esc` 取消且实时预览已偏离原值，会同步回调编辑前的已确认值以恢复预览。
- **持久化提交（`onValueCommitted`）**：仅在 `Enter`、失焦或步进且**最终合法值相较本次编辑基线确有变化**时触发一次；未修改、`Esc` 取消、或校验失败时均不触发，适合接入保存接口。
- **保留无效草稿与弹层 `Esc` 协同**：输入非数字、非整数（`integer`）或非空模式下清空后，回车或失焦会标记 `aria-invalid` / `data-invalid` 并保留当前错误草稿，不会静默覆盖或提交；编辑草稿期间按首次 `Esc` 仅还原到本次编辑前的已确认值、零提交并阻止默认行为与冒泡（不关闭外层 `Popover` / `Dialog`），再次按 `Esc` 才关闭外层弹层；未处于编辑草稿状态或 `readOnly` 时直接交由外层弹层处理 `Esc`。
- **严格校验模式（`validationMode="strict"`）**：默认 `validationMode="clamp"` 在提交时将越界值夹取到 `[min, max]` 并提交一次；行内编辑可开启 `validationMode="strict"`，越界值不自动夹取，改为标记无效并保留草稿、零提交。
- **输入法与受控同步**：IME 组合期间忽略 `Enter` / `Esc` / 方向键；受控模式下若父级拒绝更新或异步回滚 `value`，提交结束后自动回显父级当前 `value`。

## 上下文与楼层配置（实时预览）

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

## 严格校验与按提交保存（行内配置）

开启 `validationMode="strict"` 后，输入超过范围的数值（例如 `22`）按回车或失焦会保留错误草稿并显示无效状态，不会自动夹取或触发保存；按 `Esc` 恢复上次已保存的值。

```tsx
import React from 'react'
import { NumberInput, Section, SettingRow } from '@dsh-tavern/ui'

export default function StrictDemo() {
  const [saved, setSaved] = React.useState<number | null>(2)
  const [preview, setPreview] = React.useState<number | null>(2)
  const [saveCount, setSaveCount] = React.useState(0)

  return (
    <Section title="行内严格校验" variant="settings">
      <SettingRow
        title="上下文压缩阈值"
        description={`已保存：${saved ?? '空'} · 实时预览：${preview ?? '空'} · 保存次数：${saveCount}`}
      >
        <NumberInput
          label="上下文压缩阈值"
          value={saved}
          min={1}
          max={10}
          step={1}
          integer
          validationMode="strict"
          unit="轮"
          onValueChange={setPreview}
          onValueCommitted={(next) => {
            setSaved(next)
            setPreview(next)
            setSaveCount((c) => c + 1)
          }}
        />
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数             | 说明                                                               | 类型                              | 默认值    |
| ---------------- | ------------------------------------------------------------------ | --------------------------------- | --------- |
| label            | 无障碍名称（置于 `<Field>` 内时可省略）                            | `string`                          | —         |
| value            | 受控数值（允许 `null`）                                            | `number \| null`                  | —         |
| defaultValue     | 非受控初始值                                                       | `number \| null`                  | `null`    |
| min / max / step | 范围与步长                                                         | `number`                          | step `1`  |
| integer          | 仅允许整数                                                         | `boolean`                         | `false`   |
| allowEmpty       | 允许清空为 `null`                                                  | `boolean`                         | `false`   |
| validationMode   | 越界提交策略：`'clamp'` 夹取提交，`'strict'` 拒绝并保留无效草稿    | `'clamp' \| 'strict'`             | `'clamp'` |
| unit             | 右侧单位后缀（如 `层`、`tok`）                                     | `string`                          | —         |
| showStepper      | 是否显示 `−` / `+` 步进按钮                                        | `boolean`                         | `true`    |
| size             | 尺寸                                                               | `'sm' \| 'md'`                    | `'md'`    |
| disabled         | 是否禁用                                                           | `boolean`                         | `false`   |
| error            | 外部错误状态                                                       | `boolean`                         | `false`   |
| onValueChange    | 合法且在范围内的实时预览变化、步进、或 `Esc` 回退实时预览时触发    | `(value: number \| null) => void` | —         |
| onValueCommitted | 回车、失焦或步进且最终值相对编辑基线确有变化时触发（单次持久化）   | `(value: number \| null) => void` | —         |
