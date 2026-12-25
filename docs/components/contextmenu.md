---
title: ContextMenu 上下文菜单
order: 7
group:
  title: 菜单与浮层
  order: 3
---

# ContextMenu 上下文菜单

面向已有主点击行为的列表项、人物卡封面和素材瓷砖：桌面端通过**右键**或 `Shift+F10` / `ContextMenu` 键唤出，触屏端通过 **500ms 长按**唤出（自动拦截抬手点击并禁用选区），浮层直接复用 DSH `MenuSurface` 与 `MenuItemButton`。

## 右键或长按条目操作

```tsx
import React from 'react'
import { ContextMenu, Icon, ListItem, Stack, Text, type ContextMenuItem } from '@dsh-tavern/ui'

export default function Demo() {
  const [lastAction, setLastAction] = React.useState('右键点击或触屏长按下方任意人物卡')

  const makeItems = (name: string): ContextMenuItem[] => [
    { id: 'play', label: '开始游玩', icon: <Icon name="play" size={14} />, onSelect: () => setLastAction(`开始游玩「${name}」`) },
    { id: 'copy', label: '复制副本', icon: <Icon name="copy" size={14} />, shortcut: '⌘D', onSelect: () => setLastAction(`已复制「${name}」`) },
    { type: 'separator' },
    { id: 'delete', label: '删除人物卡', icon: <Icon name="trash" size={14} />, danger: true, onSelect: () => setLastAction(`准备删除「${name}」`) },
  ]

  return (
    <Stack gap={8}>
      <Text variant="caption" tone="tertiary">{lastAction}</Text>
      {['林舟 · 渡口守灯人', '许遥 · 雪山气象站'].map((name) => (
        <ContextMenu key={name} label={`${name} 操作`} items={makeItems(name)}>
          <ListItem
            title={name}
            description="右键或长按展开上下文菜单"
            onClick={() => setLastAction(`左键选中了「${name}」`)}
          />
        </ContextMenu>
      ))}
    </Stack>
  )
}
```

## API

| 参数         | 说明                                     | 类型                         | 默认值 |
| ------------ | ---------------------------------------- | ---------------------------- | ------ |
| label        | 菜单无障碍名称                           | `string`                     | 必填   |
| items        | 菜单项列表（支持 `separator` 与 `label`）| `ContextMenuItem[]`          | 必填   |
| longPress    | 是否启用触屏 500ms 长按唤出              | `boolean`                    | `true` |
| disabled     | 禁用上下文菜单                           | `boolean`                    | `false`|
| onOpenChange | 展开/关闭状态变化回调                    | `(open: boolean) => void`    | —      |

除 `<ContextMenu>` 包装组件外，也导出无头钩子 `useContextMenu(options)`，返回 `{ targetProps, menu, open, openForElement, close }` 方便与 `useListReorder` 组合使用。
