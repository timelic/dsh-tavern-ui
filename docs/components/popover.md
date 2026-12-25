---
title: Popover 浮层
order: 2
group:
  title: 菜单与浮层
  order: 3
---

# Popover 浮层

轻量非模态交互浮层，采用与 DSH 菜单一致的磨砂玻璃表面（`--dsw-specific-menu`、`--dsw-menu-backdrop-filter`、`--dsw-elevation-prominent`），由浏览器原生顶层处理裁剪、Esc 与外部点击关闭。支持标题/底部操作栏与自定义触发器。

## 筛选浮层

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [query, set] = React.useState('')
  return (
    <UI.Inline>
      <UI.Popover label="筛选">
        <UI.Stack>
          <UI.SearchInput label="标签" value={query} onChange={(e) => set(e.target.value)} />
          <UI.Button variant="outline" size="sm" disabled={!query} onClick={() => set('')}>
            重置筛选
          </UI.Button>
        </UI.Stack>
      </UI.Popover>
      {query.trim() && <UI.Badge>{query.trim()}</UI.Badge>}
    </UI.Inline>
  )
}
```

## 带标题、说明与底栏的多控件浮层

通过 `title`、`description` 与 `footer` 组织较复杂的非模态筛选或快速配置面板。

```tsx
import React from 'react'
import { Badge, Button, Checkbox, Divider, Inline, Popover, Stack, Switch } from '@dsh-tavern/ui'

const allTags = ['日常', '冒险', '海岸', '旅行']

export default function Demo() {
  const [tags, setTags] = React.useState(['海岸'])
  const [matchAll, setMatchAll] = React.useState(false)
  const toggle = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]))
  return (
    <Inline>
      <Popover
        label={tags.length ? `标签筛选 · ${tags.length}` : '标签筛选'}
        title="按标签筛选人物卡"
        description="支持多选并切换匹配模式"
        size="sm"
        align="end"
        footer={
          <Button
            variant="ghost"
            size="sm"
            disabled={!tags.length && !matchAll}
            onClick={() => {
              setTags([])
              setMatchAll(false)
            }}
          >
            清空全部
          </Button>
        }
      >
        <Stack gap={8} style={{ minWidth: 200 }}>
          {allTags.map((tag) => (
            <Checkbox key={tag} label={tag} checked={tags.includes(tag)} onChange={() => toggle(tag)} />
          ))}
          <Divider />
          <Inline>
            <Switch label="同时满足" checked={matchAll} onChange={setMatchAll} />
            <span>同时满足全部标签</span>
          </Inline>
        </Stack>
      </Popover>
      {tags.map((tag) => (
        <Badge key={tag} tone="neutral">
          {tag}
        </Badge>
      ))}
    </Inline>
  )
}
```

## 自定义触发器

传入 `trigger` 可将浮层挂载到 `IconButton` 或任意按钮上。

```tsx
import React from 'react'
import { IconButton, Inline, Popover, SettingRow, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [compact, setCompact] = React.useState(false)
  const [showMeta, setShowMeta] = React.useState(true)
  return (
    <Inline>
      <span>视图选项</span>
      <Popover
        label="视图显示设置"
        title="列表显示"
        trigger={<IconButton name="settings" label="视图显示设置" variant="outline" size="sm" tooltip={false} />}
      >
        <div style={{ minWidth: 210 }}>
          <SettingRow title="紧凑卡片">
            <Switch label="紧凑卡片" checked={compact} onChange={setCompact} />
          </SettingRow>
          <SettingRow title="显示标签">
            <Switch label="显示标签" checked={showMeta} onChange={setShowMeta} />
          </SettingRow>
        </div>
      </Popover>
    </Inline>
  )
}
```

## 受控展开与内部关闭

传入 `open` 与 `onOpenChange` 可由外部状态或浮层内部按钮精确控制展开与收起；展开态会在触发器上同步设置 `data-open`。

```tsx
import React from 'react'
import { Badge, Button, Inline, Popover, Stack, Text } from '@dsh-tavern/ui'

export default function ControlledPopoverDemo() {
  const [open, setOpen] = React.useState(false)
  const [applied, setApplied] = React.useState(false)

  return (
    <Inline>
      <Popover
        label="快捷操作"
        title="本轮叙事设定"
        open={open}
        onOpenChange={setOpen}
        footer={
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setApplied(true)
              setOpen(false)
            }}
          >
            确认并关闭
          </Button>
        }
      >
        <Stack gap={6} style={{ minWidth: 200 }}>
          <Text variant="secondary" tone="secondary">
            点击下方按钮将受控关闭浮层。
          </Text>
        </Stack>
      </Popover>
      {applied && <Badge tone="success">已应用</Badge>}
    </Inline>
  )
}
```

## API

| 参数         | 说明                                                                                     | 类型                                                                | 默认值      |
| ------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------- |
| label        | 默认按钮文案与弹窗 `aria-label`                                                          | `string`                                                            | 必填        |
| children     | 浮层主体内容                                                                             | `ReactNode`                                                         | 必填        |
| title        | 可选顶部标题                                                                             | `ReactNode`                                                         | —           |
| description  | 可选标题说明                                                                             | `ReactNode`                                                         | —           |
| footer       | 可选底部操作区（自动右对齐并绘制细线）                                                   | `ReactNode`                                                         | —           |
| trigger      | 自定义触发元素或 Base UI 风格渲染函数（接收 `ref`、`popoverTarget`、`aria-expanded`、`data-open` 等） | `ReactElement \| ((props: PopoverTriggerProps) => ReactNode)` | —           |
| open         | 受控展开状态                                                                             | `boolean`                                                           | —           |
| defaultOpen  | 非受控初始展开状态                                                                       | `boolean`                                                           | `false`     |
| onOpenChange | 展开状态变化回调                                                                         | `(open: boolean) => void`                                           | —           |
| variant      | 默认触发按钮变体                                                                         | `ButtonProps['variant']`                                            | `'outline'` |
| size         | 默认触发按钮尺寸                                                                         | `'md' \| 'sm'`                                                      | `'md'`      |
| side         | 首选弹出方向（空间不足时自动翻转）                                                       | `'bottom' \| 'top'`                                                 | `'bottom'`  |
| align        | 相对触发器的水平对齐方式                                                                 | `'start' \| 'end'`                                                  | `'start'`   |
| disabled     | 禁用触发器并在展开时自动收起                                                             | `boolean`                                                           | `false`     |
