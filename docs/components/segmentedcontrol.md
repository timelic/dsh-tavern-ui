---
title: SegmentedControl 分段选择
order: 7
group:
  title: 表单输入
  order: 2
---

# SegmentedControl 分段选择

直接导出 DSH 原生 `SegmentedControl`，带滑动指示块与完整 `tablist` 键盘导航（方向键切换分段），适合在 2–4 个互斥视图或模式间切换。

## 视图切换

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [value, set] = React.useState('全部')
  return (
    <UI.Stack>
      <UI.SegmentedControl
        id={React.useId()}
        label="来源"
        value={value}
        onChange={set}
        options={['全部', '收藏'].map((label) => ({ label, value: label }))}
      />
      <UI.Card>
        <UI.Inline>
          林舟 · 夜航来信 <UI.Badge tone="info">已收藏</UI.Badge>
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
import { SegmentedControl, SettingRow, Stack, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [mode, setMode] = React.useState('balanced')
  const [locked, setLocked] = React.useState(false)
  return (
    <Stack gap={12}>
      <SettingRow title="锁定切换">
        <Switch label="锁定切换" checked={locked} onChange={setLocked} />
      </SettingRow>
      <SegmentedControl
        id={React.useId()}
        label="生成模式"
        value={mode}
        disabled={locked}
        onChange={setMode}
        options={[
          { value: 'fast', label: '快速' },
          { value: 'balanced', label: '均衡' },
          { value: 'deep', label: '深度（需高级模型）', disabled: true, title: '当前模型不支持深度模式' },
        ]}
      />
    </Stack>
  )
}
```

## API

| 参数     | 说明                                              | 类型                                                                | 默认值  |
| -------- | ------------------------------------------------- | ------------------------------------------------------------------- | ------- |
| id       | 控件唯一标识，用于派生各分段与面板 `id`           | `string`                                                            | 必填    |
| label    | 读屏名称（`aria-label`）                          | `string`                                                            | 必填    |
| value    | 当前选中的分段 `value`                            | `T`                                                                 | 必填    |
| options  | 分段列表，每项可设 `disabled` 与 `title`          | `readonly { value: T; label: string; disabled?: boolean; title?: string }[]` | 必填 |
| onChange | 切换分段回调                                      | `(value: T) => void`                                                | 必填    |
| disabled | 锁定全部分段                                      | `boolean`                                                           | `false` |
