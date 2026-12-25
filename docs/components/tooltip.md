---
title: Tooltip 文字提示
order: 3
group:
  title: 菜单与浮层
  order: 3
---

# Tooltip 文字提示

直接导出 DSH 原生 `Tooltip`，悬停或键盘 Tab 聚焦时显示说明气泡，自动避让视口边缘且不干扰触摸点击。支持展示快捷键键帽（`shortcutKeys`）以及点击固定说明（`openOnClick`）。

## 悬停与状态切换

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [visible, set] = React.useState(false)
  return (
    <UI.Inline>
      <UI.Tooltip label={visible ? '隐藏人物卡标签' : '显示人物卡标签'} side="top">
        <UI.Button variant="outline" aria-pressed={visible} onClick={() => set(!visible)}>
          标签
        </UI.Button>
      </UI.Tooltip>
      {visible && (
        <>
          <UI.Badge>海岸</UI.Badge>
          <UI.Badge>日常</UI.Badge>
        </>
      )}
    </UI.Inline>
  )
}
```

## 方向、快捷键与点击固定说明

```tsx
import React from 'react'
import { Button, Icon, Inline, Tooltip } from '@dsh-tavern/ui'

export default () => (
  <Inline gap={12}>
    <Tooltip label="保存当前世界书" shortcutKeys={['⌘', 'S']} side="top" portal>
      <Button variant="outline" size="sm">
        带快捷键提示
      </Button>
    </Tooltip>
    <Tooltip label="出现在右侧的提示" side="right" portal>
      <Button variant="outline" size="sm">
        右侧提示
      </Button>
    </Tooltip>
    <Tooltip
      label="点击后气泡保持打开，方便在触屏设备或信息按钮上阅读较长说明。"
      side="bottom"
      portal
      openOnClick
    >
      <Button variant="ghost" size="sm" icon={<Icon name="warning" size={14} />}>
        点击固定说明
      </Button>
    </Tooltip>
  </Inline>
)
```

## API

| 参数         | 说明                                       | 类型                                       | 默认值    |
| ------------ | ------------------------------------------ | ------------------------------------------ | --------- |
| label        | 提示文案或惰性求值函数                     | `string \| (() => string)`                 | 必填      |
| children     | 单个可接收 `ref` 的触发元素                | `ReactElement`                             | 必填      |
| shortcutKeys | 附带展示的快捷键键帽列表                   | `readonly string[]`                        | —         |
| side         | 首选方向（空间不足时自动翻转）             | `'top' \| 'bottom' \| 'left' \| 'right'`   | `'right'` |
| portal       | 是否通过 Portal 渲染到 `body` 防止裁剪     | `boolean`                                  | `false`   |
| openOnClick  | 点击时固定气泡供阅读                       | `boolean`                                  | `false`   |
| delayMs      | 悬停显示延迟（毫秒）                       | `number`                                   | `0`       |
| disabled     | 禁用提示                                   | `boolean`                                  | `false`   |
