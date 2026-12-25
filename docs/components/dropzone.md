---
title: DropZone 拖拽区域
order: 9
group:
  title: 菜单与浮层
  order: 3
---

# DropZone 拖拽区域

直接共享 DSH 原生 `DropZone`：用于在应用内拖拽文件或卡片期间，通过固定定位在目标矩形上覆盖一层磨砂虚线投放卡片。拖拽经过时自动高亮品牌强调色，并在释放时触发 `onDrop` 且阻止冒泡到外层文档。

## 模拟拖拽投放遮罩

点击按钮模拟在指定面板区域上方激活 `DropZone` 投放卡片（实际业务中由 `dragstart` / `dragend` 驱动并配合 `createPortal(..., document.body)` 挂载）。

```tsx
import React from 'react'
import { Button, Card, DropZone, Icon, Inline, Stack, Text, type DropZoneRect } from '@dsh-tavern/ui'

export default function Demo() {
  const boxRef = React.useRef<HTMLDivElement>(null)
  const [rect, setRect] = React.useState<DropZoneRect | null>(null)
  const [status, setStatus] = React.useState('点击按钮在下方卡片上预览拖拽投放层')

  function toggle() {
    if (rect) {
      setRect(null)
      return
    }
    const r = boxRef.current?.getBoundingClientRect()
    if (r) setRect({ left: r.left, top: r.top, width: r.width, height: r.height })
  }

  return (
    <Stack gap={12}>
      <Inline gap={8}>
        <Button size="sm" variant={rect ? 'primary' : 'outline'} onClick={toggle}>
          {rect ? '关闭投放层' : '模拟拖拽投放层'}
        </Button>
        <Text variant="caption" tone="tertiary">
          {status}
        </Text>
      </Inline>
      <div ref={boxRef}>
        <Card padding="md" style={{ minHeight: 132, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="secondary" tone="tertiary">
            人物卡与世界书工作区（拖拽资产文件至此导入）
          </Text>
        </Card>
      </div>
      {rect && (
        <DropZone
          rect={rect}
          icon={<Icon name="upload" size={20} />}
          label="松开导入到当前酒馆"
          onDrop={() => {
            setRect(null)
            setStatus('已接收投放文件')
          }}
        />
      )}
    </Stack>
  )
}
```

## API

| 参数   | 说明                                           | 类型           | 默认值  |
| ------ | ---------------------------------------------- | -------------- | ------- |
| rect   | 覆盖的视口矩形 `{ left, top, width, height }`  | `DropZoneRect` | 必填    |
| icon   | 卡片中央展示的图标                             | `ReactNode`    | 必填    |
| label  | 投放操作说明文案                               | `string`       | 必填    |
| quiet  | 仅在指针悬停于该区域上方时显示卡片             | `boolean`      | `false` |
| raised | 重叠区域中提升堆叠层级                         | `boolean`      | `false` |
| onDrop | 释放拖拽回调                                   | `() => void`   | 必填    |
