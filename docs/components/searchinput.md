---
title: SearchInput 搜索框
order: 2
group:
  title: 表单输入
  order: 2
---

# SearchInput 搜索框

基于 DSH `Input` 封装，隐藏浏览器原生清除图标，在有输入内容时显示 DSH 样式清空按钮并自动保持焦点；保留原生 `onChange`（`ChangeEvent<HTMLInputElement>`）事件语义并支持 `<Field>` 上下文关联。

## 实时筛选

```tsx
import React from 'react'
import { Badge, Button, EmptyState, Icon, ListItem, SearchInput, Section, Stack } from '@dsh-tavern/ui'

const roster = [
  { name: '灯塔小镇 · 雨夜来信', desc: '林澄 · 轻悬疑 / 日常', tag: 'MVU' },
  { name: '许遥 · 雪山电台', desc: '高海拔气象站 · 短波通信', tag: '冒险' },
  { name: '简宁 · 雨巷书店', desc: '旧城二手书店 · 扉页便签', tag: '日常' },
]

export default function Demo() {
  const [query, set] = React.useState('')
  const items = roster.filter(
    (item) => item.name.includes(query.trim()) || item.desc.includes(query.trim()),
  )
  const [selected, pick] = React.useState(roster[0].name)
  return (
    <Stack gap={12}>
      <SearchInput label="搜索人物卡" value={query} onChange={(e) => set(e.target.value)} />
      <Section
        title="匹配结果"
        badge={
          <Badge tone="neutral" role="status">
            {items.length} 张
          </Badge>
        }
        variant="settings"
      >
        {items.length ? (
          items.map((item) => (
            <ListItem
              key={item.name}
              compact
              title={item.name}
              description={item.desc}
              selected={selected === item.name}
              onClick={() => pick(item.name)}
            >
              <Badge tone={item.tag === 'MVU' ? 'info' : 'neutral'}>{item.tag}</Badge>
              {selected === item.name && <Icon name="check" size={14} />}
            </ListItem>
          ))
        ) : (
          <EmptyState
            status="empty"
            title="没有匹配的人物卡"
            minHeight={132}
            action={
              <Button variant="outline" size="sm" onClick={() => set('')}>
                清空搜索
              </Button>
            }
          />
        )}
      </Section>
    </Stack>
  )
}
```

## 工具栏组合与禁用态

在列表顶部与筛选下拉、按钮同行排列时，用弹性容器承载搜索框以自适应剩余宽度。

```tsx
import React from 'react'
import { IconButton, Inline, SearchInput, Select, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [keyword, setKeyword] = React.useState('灯塔')
  const [scope, setScope] = React.useState('全部')
  return (
    <Stack gap={12}>
      <Inline>
        <div style={{ flex: '1 1 160px', minWidth: 0 }}>
          <SearchInput
            label="筛选世界书条目"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onClear={() => setKeyword('')}
          />
        </div>
        <Select
          variant="outline"
          size="sm"
          aria-label="筛选范围"
          value={scope}
          options={['全部', '常驻', '非常驻']}
          onValueChange={setScope}
        />
        <IconButton name="plus" label="新建条目" variant="outline" size="sm" />
      </Inline>
      <SearchInput label="离线时不可搜索" defaultValue="" disabled />
    </Stack>
  )
}
```

## API

| 参数       | 说明                                                                | 类型                                   | 默认值   |
| ---------- | ------------------------------------------------------------------- | -------------------------------------- | -------- |
| label      | 读屏名称，默认同时作为 `placeholder`（嵌套在 `<Field>` 内时可省略） | `string`                               | —        |
| size       | 输入框外框高度（桌面端 `md` 32px / `--dsh-ui-control-height-md`、`sm` 28px / `--dsh-ui-control-height-sm`；触屏粗指针端自动抬升至最小 44px / `--dsh-ui-touch-target-min` 并保持 16px 字号） | `'md' \| 'sm'` | `'md'` |
| clearLabel | 内置清空按钮的 `aria-label`                                         | `string`                               | `'清除'` |
| onClear    | 点击清空按钮回调；省略时自动清空并通过原生事件触发 `onChange`       | `() => void`                           | —        |
| onChange   | 原生输入变化事件回调（保留 `ChangeEvent<HTMLInputElement>`）        | `ChangeEventHandler<HTMLInputElement>` | —        |
| disabled   | 禁用状态（在 `<Field disabled>` 内自动继承）                        | `boolean`                              | `false`  |
| ...rest    | 透传 `InputProps` 与原生 `<input>` 属性及 `ref`                     | `Omit<InputProps, 'type' \| 'icon' \| 'size'>` | — |
