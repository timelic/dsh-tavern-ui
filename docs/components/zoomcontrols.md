---
title: ZoomControls 缩放控制
order: 10
group:
  title: 菜单与浮层
  order: 3
---

# ZoomControls 缩放控制

直接共享 DSH 原生 `ZoomControls` 与 `DOCUMENT_ZOOM` 常量：底部居中悬浮的文档/画布缩放工具条，支持步进放大缩小、预设比例下拉菜单与「适合宽度」切换，适合酒馆 CG 大图预览、立绘查看与剧情图谱画布。

## CG 预览画布缩放

```tsx
import React from 'react'
import { DOCUMENT_ZOOM, Text, ZoomControls } from '@dsh-tavern/ui'

const labels = {
  controls: '缩放控制',
  menu: '选择缩放比例',
  out: '缩小',
  into: '放大',
  value: (percent: number) => `${percent}%`,
}

export default function Demo() {
  const [zoom, setZoom] = React.useState(1)
  const [fitSelected, setFitSelected] = React.useState(true)

  return (
    <div
      style={{
        position: 'relative',
        height: 220,
        borderRadius: 'var(--dsw-radius-lg)',
        background: 'var(--dsw-alias-bg-module-platform)',
        border: '0.5px solid var(--dsw-alias-border-l2)',
        overflow: 'hidden',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div
        style={{
          transform: `scale(${zoom})`,
          transition: 'transform 0.16s ease',
          padding: '16px 24px',
          borderRadius: 'var(--dsw-radius-md)',
          background: 'var(--dsw-alias-bg-layer-1)',
          boxShadow: 'var(--dsw-elevation-panel)',
        }}
      >
        <Text variant="bodyStrong">林舟 · 灯塔立绘（{Math.round(zoom * 100)}%）</Text>
      </div>
      <ZoomControls
        zoom={zoom}
        visible
        labels={labels}
        fit={{
          label: '适合画布',
          selected: fitSelected,
          onSelect: () => {
            setZoom(1)
            setFitSelected(true)
          },
        }}
        onZoom={(next) => {
          const clamped = Math.max(DOCUMENT_ZOOM.minimum, Math.min(DOCUMENT_ZOOM.maximum, next))
          setZoom(clamped)
          setFitSelected(false)
        }}
        onActiveChange={() => {}}
      />
    </div>
  )
}
```

## API

| 参数           | 说明                                         | 类型                       | 默认值 |
| -------------- | -------------------------------------------- | -------------------------- | ------ |
| zoom           | 当前缩放倍率（如 `1` 表示 100%）             | `number`                   | 必填   |
| visible        | 是否显示悬浮缩放条                           | `boolean`                  | 必填   |
| labels         | 本地化文案对象 `DocumentZoomLabels`          | `DocumentZoomLabels`       | 必填   |
| fit            | 可选的「适合窗口」菜单项 `{ label, selected, onSelect }` | `object`        | —      |
| onZoom         | 缩放变更回调                                 | `(zoom: number) => void`   | 必填   |
| onActiveChange | 工具栏交互/菜单展开态变化回调                | `(active: boolean) => void`| 必填   |
| className      | 覆盖定位（如 `bottom` 与 `max-width`）       | `string`                   | —      |
