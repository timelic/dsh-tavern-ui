---
title: Segmented 分段选择
order: 7
group:
  title: 表单输入
  order: 2
---

# Segmented 分段选择

`Segmented` 带完整方向键键盘导航，适合在 2–4 个高频、同级、短标签的互斥视图或模式间切换。默认按内容宽度包裹；传入 `fullWidth` 时占满整行并均分各选项。

## 视图切换

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [value, set] = React.useState('全部')
  return (
    <UI.Stack>
      <UI.Segmented
        aria-label="来源"
        value={value}
        onChange={set}
        options={['全部', '收藏'].map((label) => ({ label, value: label }))}
      />
      <UI.Card>
        <UI.Inline>
          林舟 · 夜航来信 <UI.Badge tone="accent">已收藏</UI.Badge>
        </UI.Inline>
      </UI.Card>
      {value === '全部' && <UI.Card>许遥 · 雪山电台</UI.Card>}
    </UI.Stack>
  )
}
```

## 三段模式与禁用项

单个分段可单独禁用并附带说明，整组控件也可通过 `disabled` 锁定。

```tsx
import React from 'react'
import { Segmented, SettingRow, Stack, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [mode, setMode] = React.useState('balanced')
  const [locked, setLocked] = React.useState(false)
  return (
    <Stack gap={12}>
      <SettingRow title="锁定切换">
        <Switch label="锁定切换" checked={locked} onChange={setLocked} />
      </SettingRow>
      <Segmented
        aria-label="生成模式"
        value={mode}
        disabled={locked}
        onChange={setMode}
        options={[
          { value: 'fast', label: '快速' },
          { value: 'balanced', label: '均衡' },
          { value: 'deep', label: '深度（需高级模型）', disabled: true },
        ]}
      />
    </Stack>
  )
}
```

## API

`options` 包含 `value`、`label` 与可选的 `icon`、`disabled`。使用 `value` / `onChange` 控制选中项，或使用 `defaultValue`。通过 `aria-label` 命名控件；`size` 支持 `sm` 和 `md`，`fullWidth` 控制是否撑满整行并均分选项。
