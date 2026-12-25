---
title: DraggableImage 可拖拽图片
order: 22
group:
  title: 信息展示
  order: 5
---

# DraggableImage 可拖拽图片

直接共享 DSH 原生 `DraggableImage`：为角色立绘、CG 缩略图与场景图提供原图拖放能力，通过显式的 `fileDrag` 回调按需准备文件载荷（`Blob` / `URL`），并在拖拽结束后自动抑制紧随其后的误点击。

## 场景图拖拽导出示例

```tsx
import React from 'react'
import { DraggableImage, Stack, Text, type FileDragActions } from '@dsh-tavern/ui'

const artwork =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect width="360" height="220" fill="url(#g)"/><circle cx="270" cy="70" r="28" fill="#fef9c3" opacity="0.9"/><path d="M0 165 Q100 135 200 165 T360 155 L360 220 L0 220 Z" fill="#020617" opacity="0.65"/></svg>',
  )

export default function Demo() {
  const [log, setLog] = React.useState('尝试拖拽下方图片，或点击查看点击防误触行为')

  const fileDrag = React.useMemo<FileDragActions>(
    () => ({
      async prepare(source) {
        setLog(`已准备拖拽文件：${source.name ?? 'scene.svg'}`)
        return {
          start(transfer) {
            transfer.setData('text/plain', source.name ?? 'scene.svg')
            return true
          },
          release() {},
        }
      },
      reportFailure() {
        setLog('文件准备失败，请重试')
      },
    }),
    [],
  )

  return (
    <Stack gap={10}>
      <DraggableImage
        src={artwork}
        name="harbor-cg.svg"
        alt="海岸灯塔场景图"
        fileDrag={fileDrag}
        onClick={() => setLog('触发普通点击（可配合 ImageLightbox 打开大图）')}
        style={{
          width: 220,
          borderRadius: 'var(--dsw-radius-md)',
          border: '0.5px solid var(--dsw-alias-border-l3)',
          cursor: 'grab',
        }}
      />
      <Text variant="caption" tone="tertiary">
        {log}
      </Text>
    </Stack>
  )
}
```

## API

| 参数            | 说明                                         | 类型              | 默认值 |
| --------------- | -------------------------------------------- | ----------------- | ------ |
| src             | 图片地址                                     | `string`          | 必填   |
| name            | 拖拽导出时的文件名                           | `string`          | 必填   |
| fileDrag        | 应用侧提供的 `{ prepare, reportFailure }`    | `FileDragActions` | 必填   |
| resourceAddress | 可选的宿主资源地址                           | `string`          | —      |
| original        | 已在内存中的原始 `File` 对象                 | `File`            | —      |
