---
title: ImageLightbox 图片灯箱
order: 8
group:
  title: 菜单与浮层
  order: 3
---

# ImageLightbox 图片灯箱

直接共享 DSH 原生 `ImageLightbox`：点击缩略图后通过 `document.body` Portal 展示全屏原图浮层，支持 `Escape`、点击遮罩与关闭按钮退出，并在卸载时自动恢复触发元素焦点。适用于酒馆 CG 画廊、人物立绘与场景图预览。

## 点击缩略图全屏预览

```tsx
import React from 'react'
import { Button, ImageLightbox, Inline, Stack, Text } from '@dsh-tavern/ui'

const posterSvg =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="55%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><circle cx="470" cy="110" r="46" fill="#fef3c7" opacity="0.9"/><path d="M0 265 Q180 220 360 265 T640 250 L640 360 L0 360 Z" fill="#0f172a" opacity="0.72"/></svg>',
  )

export default function Demo() {
  const [open, setOpen] = React.useState(false)

  return (
    <Stack gap={10}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          padding: 0,
          border: '0.5px solid var(--dsw-alias-border-l3)',
          borderRadius: 'var(--dsw-radius-md)',
          overflow: 'hidden',
          cursor: 'zoom-in',
          width: 240,
          background: 'transparent',
        }}
      >
        <img src={posterSvg} alt="海岸灯塔 CG 预览" style={{ display: 'block', width: '100%' }} />
      </button>
      <Inline gap={8}>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          放大查看原图
        </Button>
        <Text variant="caption" tone="tertiary">
          按 Esc 或点击遮罩关闭并恢复焦点
        </Text>
      </Inline>
      {open && (
        <ImageLightbox
          src={posterSvg}
          alt="海岸灯塔 CG 预览"
          labels={{ dialog: '场景图预览', close: '关闭预览' }}
          onClose={() => setOpen(false)}
        />
      )}
    </Stack>
  )
}
```

## API

| 参数             | 说明                                       | 类型                    | 默认值 |
| ---------------- | ------------------------------------------ | ----------------------- | ------ |
| src              | 原图地址                                   | `string`                | 必填   |
| alt              | 图片替代文本                               | `string`                | 必填   |
| labels           | `{ dialog, close }` 本地化无障碍文案       | `ImageLightboxLabels`   | 必填   |
| onClose          | 关闭回调                                   | `() => void`            | 必填   |
| contextMenuProps | 原图右键菜单与键盘快捷键绑定               | `HTMLAttributes` 子集   | —      |
