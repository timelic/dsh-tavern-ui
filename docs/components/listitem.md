---
title: ListItem 列表项
order: 2
group:
  title: 信息展示
  order: 5
---

# ListItem 列表项

参照 DSH 列表行与侧边栏导航项设计：整行作为单一按钮触发动作，选中态采用克制的 DSH 中性底色（`--dsw-specific-sidebar-nav-item-active`），禁用态采用 40% 不透明度。支持前置图标/状态点（`leading`）、元数据行（`meta`）、紧凑模式与危险项。

## 单选列表与禁用态

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [selected, pick] = React.useState('夜航来信')
  return (
    <UI.Stack gap={4}>
      {['夜航来信', '雪山电台', '雨巷书店'].map((name, index) => (
        <UI.ListItem
          key={name}
          title={name}
          description={['林舟 · 海岸', '许遥 · 旅行', '简宁 · 尚未导入'][index]}
          disabled={index === 2}
          aria-pressed={name === selected}
          onClick={() => pick(name)}
        >
          {name === selected && <UI.Icon name="check" label="已选" />}
        </UI.ListItem>
      ))}
    </UI.Stack>
  )
}
```

## 前置图标、元数据与危险项

```tsx
import React from 'react'
import { Badge, Icon, ListItem, Section, StateDot } from '@dsh-tavern/ui'

export default function Demo() {
  const [current, setCurrent] = React.useState('ferry')
  return (
    <Section title="最近存档">
      <ListItem
        title="渡口夜航 · 第 14 回合"
        description="林舟 · 海岸灯塔线"
        meta="2 分钟前更新 · 3.2k tokens"
        leading={<StateDot state="done" />}
        selected={current === 'ferry'}
        onClick={() => setCurrent('ferry')}
      >
        <Badge tone="info">当前</Badge>
      </ListItem>
      <ListItem
        title="北岸观测站 · 第 6 回合"
        description="许遥 · 暴雪通信线"
        meta="昨天 22:10 · 1.8k tokens"
        leading={<StateDot state="idle" />}
        selected={current === 'radio'}
        onClick={() => setCurrent('radio')}
      />
      <ListItem
        title="清空本地缓存存档"
        description="移除全部临时预览数据"
        leading={<Icon name="trash" size={16} />}
        danger
        compact
        onClick={() => setCurrent('ferry')}
      />
    </Section>
  )
}
```

## 可展开条目与状态徽标

```tsx
import React from 'react'
import { Badge, ListItem, Section } from '@dsh-tavern/ui'

const rows = [
  { id: 'a', title: '防波堤灯塔', desc: '灯塔、码头', tone: 'success' as const, state: '非常驻', detail: '每晚十点熄灭，港口停航时西窗挂蓝灯。' },
  { id: 'b', title: '客轮守则', desc: '登船须出示船票', tone: 'quiet' as const, state: '禁用', detail: '当前条目已禁用，不会注入对话上下文。' },
]

export default function Demo() {
  const [openId, setOpenId] = React.useState<string | null>('a')
  return (
    <Section title="条目预览">
      {rows.map((row) => (
        <div key={row.id}>
          <ListItem
            title={row.title}
            description={row.desc}
            aria-expanded={openId === row.id}
            onClick={() => setOpenId(openId === row.id ? null : row.id)}
          >
            <Badge tone={row.tone}>{row.state}</Badge>
          </ListItem>
          {openId === row.id && (
            <div style={{ padding: '8px 12px 12px', color: 'var(--dsw-alias-label-secondary)', fontSize: 13 }}>
              {row.detail}
            </div>
          )}
        </div>
      ))}
    </Section>
  )
}
```

## API

| 参数        | 说明                                           | 类型                   | 默认值          |
| ----------- | ---------------------------------------------- | ---------------------- | --------------- |
| title       | 主标题（14px 中等字重）                        | `string`               | 必填            |
| description | 次级说明文字（13px `label-tertiary`）          | `ReactNode`            | —               |
| leading     | 左侧前置图标、头像或 `StateDot`                | `ReactNode`            | —               |
| meta        | 第三行小号元数据（11px `label-caption`）       | `ReactNode`            | —               |
| selected    | 选中态（等价于 `aria-pressed` / `aria-current`） | `boolean`            | `false`         |
| compact     | 紧凑行高（36px）                               | `boolean`              | `false`         |
| danger      | 危险动作配色                                   | `boolean`              | `false`         |
| children    | 右侧附加区域（如图标、徽标、序号）             | `ReactNode`            | —               |
| disabled    | 禁用状态                                       | `boolean`              | `false`         |
