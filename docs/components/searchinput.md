---
title: SearchInput 搜索框
order: 2
group:
  title: 表单输入
  order: 2
---

# SearchInput 搜索框

基于 DSH `Input` 封装，隐藏浏览器原生清除图标，在有输入内容时显示 DSH 样式清空按钮并自动保持焦点。

## 实时筛选

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [query, set] = React.useState('')
  const names = ['林舟 · 夜航来信', '许遥 · 雪山电台', '简宁 · 雨巷书店'].filter((name) =>
    name.includes(query.trim()),
  )
  const [selected, pick] = React.useState('')
  return (
    <UI.Stack gap={8}>
      <UI.SearchInput label="搜索人物卡" value={query} onChange={(e) => set(e.target.value)} />
      <div role="status">找到 {names.length} 张人物卡</div>
      {names.map((name) => (
        <UI.ListItem key={name} title={name} aria-pressed={selected === name} onClick={() => pick(name)}>
          {selected === name && <UI.Icon name="check" />}
        </UI.ListItem>
      ))}
      {!names.length && (
        <UI.EmptyState
          status="empty"
          title="没有匹配的人物卡"
          minHeight={140}
          action={
            <UI.Button variant="outline" onClick={() => set('')}>
              清空搜索
            </UI.Button>
          }
        />
      )}
    </UI.Stack>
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
          onChange={setScope}
        />
        <IconButton name="plus" label="新建条目" variant="outline" size="sm" />
      </Inline>
      <SearchInput label="离线时不可搜索" defaultValue="" disabled />
    </Stack>
  )
}
```

## API

| 参数       | 说明                                    | 类型         | 默认值   |
| ---------- | --------------------------------------- | ------------ | -------- |
| label      | 读屏名称，默认同时作为 `placeholder`    | `string`     | 必填     |
| clearLabel | 内置清空按钮的 `aria-label`             | `string`     | `'清除'` |
| onClear    | 点击清空按钮回调；省略时自动清空并触发 `onChange` | `() => void` | —        |
| disabled   | 禁用状态                                | `boolean`    | `false`  |
| ...rest    | 透传 `Input` 与原生 `<input>` 属性      | `InputProps` | —        |
