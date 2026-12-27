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
import { Badge, Icon, ListItem, Section } from '@dsh-tavern/ui'

export default function Demo() {
  const [current, setCurrent] = React.useState('ferry')
  return (
    <Section title="最近存档">
      <ListItem
        title="渡口夜航 · 第 14 回合"
        description="林舟 · 海岸灯塔线"
        meta="2 分钟前更新 · 3.2k tokens"
        leading={<Badge tone="success" dot />}
        selected={current === 'ferry'}
        onClick={() => setCurrent('ferry')}
      >
        <Badge tone="accent">当前</Badge>
      </ListItem>
      <ListItem
        title="北岸观测站 · 第 6 回合"
        description="许遥 · 暴雪通信线"
        meta="昨天 22:10 · 1.8k tokens"
        leading={<Badge dot />}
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
  { id: 'b', title: '客轮守则', desc: '登船须出示船票', tone: 'neutral' as const, state: '禁用', detail: '当前条目已禁用，不会注入对话上下文。' },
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
            <div style={{ padding: '8px 12px 12px', color: 'var(--dsh-ui-text-secondary)', fontSize: 13 }}>
              {row.detail}
            </div>
          )}
        </div>
      ))}
    </Section>
  )
}
```

## 带独立操作按钮的行（`as="div"`）

当行尾需要放置独立按钮（如解绑 `×`、安装按钮或菜单）时，传入 `as="div"` 将左侧点击区与右侧操作区分离，避免无效的按钮嵌套。

```tsx
import React from 'react'
import { Badge, IconButton, ListItem, Section } from '@dsh-tavern/ui'

export default function Demo() {
  const [books, setBooks] = React.useState(['灯塔小镇设定集', '值班簿 MVU 规则'])
  return (
    <Section title="已绑定世界书" variant="settings">
      {books.map((title, i) => (
        <ListItem key={title} as="div" compact title={title} description={i === 0 ? '主书' : '附加世界书'}>
          {i === 0 && <Badge tone="accent">主书</Badge>}
          <IconButton
            variant="ghost"
            size="sm"
            name="close"
            label={'解绑 ' + title}
            onClick={() => setBooks((prev) => prev.filter((x) => x !== title))}
          />
        </ListItem>
      ))}
    </Section>
  )
}
```

## API

| 参数        | 说明                                                       | 类型                | 默认值     |
| ----------- | ---------------------------------------------------------- | ------------------- | ---------- |
| title       | 主标题（14px 中等字重）                                    | `string`            | 必填       |
| description | 次级说明文字（13px `label-tertiary`）                      | `ReactNode`         | —          |
| leading     | 左侧前置图标、头像或 `Badge`                            | `ReactNode`         | —          |
| meta        | 第三行小号元数据（11px `label-caption`）                   | `ReactNode`         | —          |
| as          | `'button'` 整行按钮；`'div'` 分离主按钮与右侧独立交互控件  | `'button' \| 'div'` | `'button'` |
| selected    | 选中态（等价于 `aria-pressed` / `aria-current`）           | `boolean`           | `false`    |
| compact     | 紧凑行高（36px）                                           | `boolean`           | `false`    |
| danger      | 危险动作配色                                               | `boolean`           | `false`    |
| children    | 右侧附加区域（如图标、徽标、独立操作按钮）                 | `ReactNode`         | —          |
| disabled    | 禁用状态                                                   | `boolean`           | `false`    |

## NavigationRow 导航目录

用 `aria-expanded` 标记可折叠的分组。当前分组使用 `activeGroup`，当前会话使用 `selected` 和 `aria-current`。行尾操作放在 `actions` 内，批量勾选框放在 `selectionControl` 内，均与主按钮平级。鼠标悬停或键盘焦点进入时显示操作，触屏常显。

```tsx
import React from 'react'
import { NavigationRow, IconButton, Stack } from '@dsh-tavern/ui'

export default function DirectoryDemo() {
  const [open, toggle] = React.useState(true)
  const [current, pick] = React.useState('雨夜旅店')
  const [saved, save] = React.useState('')
  return (
    <Stack gap={2}>
      <NavigationRow label="旅途" aria-expanded={open} activeGroup onClick={() => toggle(!open)} />
      {open && ['雨夜旅店', '黄昏列车'].map(label => (
        <NavigationRow key={label} label={label} description={saved === label ? '已收藏' : '上次的冒险'}
          selected={current === label} aria-current={current === label} onClick={() => pick(label)}
          actions={<IconButton name="star" label={saved === label ? '取消收藏' : '收藏'}
            onClick={() => save(saved === label ? '' : label)} />} />
      ))}
    </Stack>
  )
}
```
