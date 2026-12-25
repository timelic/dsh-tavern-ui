---
title: SettingRow 设置项
order: 5
group:
  title: 信息展示
  order: 5
---

# SettingRow 设置项

参照 DSH `FontSizeRow` 与 `RuleRow` 节奏（52px 最小行高、14px 主标签 + 12px `label-tertiary` 描述）。支持前置图标（`leading`）、纵向堆叠布局（`layout="vertical"`）与禁用联动（`disabled`）。

## 开关设置项

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [enabled, toggle] = React.useState(true)
  return (
    <UI.SettingRow
      title="联网搜索"
      description={enabled ? '允许当前对话查询网络资料' : '关闭后仅使用本地内容'}
    >
      <UI.Switch label="联网搜索" checked={enabled} onChange={toggle} />
    </UI.SettingRow>
  )
}
```

## 前置图标与状态说明

```tsx
import React from 'react'
import { Badge, Icon, Inline, Input, Section, Select, SettingRow, StateDot } from '@dsh-tavern/ui'

export default function Demo() {
  const [alias, setAlias] = React.useState('阿舟')
  const [mode, setMode] = React.useState('跟随前台')
  return (
    <Section title="模型与称呼">
      <SettingRow
        title="玩家称呼"
        description="替换开场白中的默认称呼"
        leading={<Icon name="edit" size={16} />}
      >
        <div style={{ width: 140 }}>
          <Input aria-label="称呼输入" value={alias} onChange={(e) => setAlias(e.target.value)} />
        </div>
      </SettingRow>
      <SettingRow
        title="后台模型"
        leading={<Icon name="settings" size={16} />}
        description={
          <Inline gap={4}>
            <StateDot state={mode === '跟随前台' ? 'done' : 'warning'} />
            {mode === '跟随前台' ? '已就绪' : '需单独配置'}
          </Inline>
        }
      >
        <Badge tone="neutral">后台</Badge>
        <Select aria-label="模型策略" value={mode} options={['跟随前台', '独立模型']} onChange={setMode} />
      </SettingRow>
    </Section>
  )
}
```

## 纵向堆叠布局

当控件本身较宽（如多行文本域或分段选择器）时，使用 `layout="vertical"` 将标签与控件上下排列。

```tsx
import React from 'react'
import { Section, SettingRow, Textarea } from '@dsh-tavern/ui'

export default function Demo() {
  const [note, setNote] = React.useState('保持克制冷静的叙事口吻，避免剧透后续章节。')
  return (
    <Section title="作者备注">
      <SettingRow
        title="本局附加指令"
        description="追加到系统提示词末尾"
        layout="vertical"
      >
        <Textarea
          aria-label="本局附加指令"
          autoSize
          showCount
          maxLength={120}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </SettingRow>
    </Section>
  )
}
```

## 可点击跳转行

传入 `onClick` 与 `chevron` 可渲染为整行可点击的导航设置项（如「本局设置 → 舞台设置」）。

```tsx
import React from 'react'
import { Section, SettingRow, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [count, setCount] = React.useState(0)
  return (
    <Section title="舞台" variant="settings">
      <SettingRow title="舞台设置" onClick={() => setCount((n) => n + 1)} chevron>
        <Text variant="secondary" tone="tertiary">
          {count ? `已打开 ${count} 次` : '舞台模式已开启'}
        </Text>
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数        | 说明                                           | 类型                         | 默认值         |
| ----------- | ---------------------------------------------- | ---------------------------- | -------------- |
| title       | 设置项名称（14px）                             | `string`                     | 必填           |
| description | 下方辅助说明（12px）                           | `ReactNode`                  | —              |
| leading     | 左侧前置图标                                   | `ReactNode`                  | —              |
| layout      | `'horizontal'` 左右对齐；`'vertical'` 上下堆叠 | `'horizontal' \| 'vertical'` | `'horizontal'` |
| disabled    | 将标题和图标弱化为不可用色调                   | `boolean`                    | `false`        |
| onClick     | 点击整行回调，传入后渲染为可点击导航按钮行     | `() => void`                 | —              |
| chevron     | 在右侧显示 `›` 跳转箭头                        | `boolean`                    | `false`        |
| children    | 右侧或下方控件区域                             | `ReactNode`                  | —              |
