---
title: IconButton 图标按钮
order: 2
group:
  title: 按钮与图标
  order: 1
---

# IconButton 图标按钮

纯图标操作按钮，固定为方形几何（`md` 36×36、`sm` 28×28），必须通过 `label` 提供读屏名称，并默认附带 DSH [Tooltip](/components/tooltip)。

## 行内编辑

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [editing, set] = React.useState(false)
  const [name, rename] = React.useState('夜航来信')
  const [draft, change] = React.useState(name)
  return (
    <UI.Inline>
      {editing ? (
        <>
          <UI.Input aria-label="人物卡名称" value={draft} onChange={(e) => change(e.target.value)} />
          <UI.IconButton
            name="check"
            label="确认修改"
            size="sm"
            variant="outline"
            disabled={!draft.trim()}
            onClick={() => {
              rename(draft.trim())
              set(false)
            }}
          />
          <UI.IconButton name="close" label="取消修改" size="sm" onClick={() => set(false)} />
        </>
      ) : (
        <>
          {name}
          <UI.IconButton
            name="edit"
            label="编辑"
            size="sm"
            onClick={() => {
              change(name)
              set(true)
            }}
          />
        </>
      )}
    </UI.Inline>
  )
}
```

## 变体与尺寸

在工具栏或卡片角落优先使用 `size="sm"`，危险动作搭配 `danger`。

```tsx
import React from 'react'
import { IconButton, Inline, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [tip, setTip] = React.useState('悬停按钮可查看 DSH Tooltip')
  return (
    <Stack gap={12}>
      <Inline>
        <IconButton name="plus" label="新建条目" variant="primary" onClick={() => setTip('触发：新建条目')} />
        <IconButton name="refresh" label="刷新列表" variant="outline" onClick={() => setTip('触发：刷新列表')} />
        <IconButton name="settings" label="面板设置" variant="ghost" onClick={() => setTip('触发：面板设置')} />
        <IconButton name="trash" label="删除条目" variant="outline" danger onClick={() => setTip('触发：删除条目')} />
        <IconButton name="copy" label="加载中" variant="outline" loading />
      </Inline>
      <Inline>
        <IconButton name="plus" label="小号新建" size="sm" variant="outline" onClick={() => setTip('触发：小号新建')} />
        <IconButton name="copy" label="复制" size="sm" onClick={() => setTip('触发：复制')} />
        <IconButton name="trash" label="删除" size="sm" danger onClick={() => setTip('触发：删除')} />
        <IconButton name="edit" label="不可编辑" size="sm" disabled />
      </Inline>
      <small role="status">{tip}</small>
    </Stack>
  )
}
```

## API

| 参数     | 说明                                  | 类型                                    | 默认值    |
| -------- | ------------------------------------- | --------------------------------------- | --------- |
| name     | 常用图标名（见 [Icon](/components/icon)） | `IconName`                              | 必填      |
| label    | 读屏名称与默认 Tooltip 文案           | `string`                                | 必填      |
| variant  | 按钮变体                              | `'ghost' \| 'outline' \| 'primary' \| 'toolbar'` | `'ghost'` |
| size     | 方形尺寸（`md` 36px，`sm` 28px）      | `'md' \| 'sm'`                          | `'md'`    |
| tooltip  | 是否自动包裹 DSH Tooltip              | `boolean`                               | `true`    |
| danger   | 危险动作配色                          | `boolean`                               | `false`   |
| loading  | 显示加载状态并禁用点击                | `boolean`                               | `false`   |
| disabled | 禁用状态                              | `boolean`                               | `false`   |
