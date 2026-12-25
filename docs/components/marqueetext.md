---
title: MarqueeText 滚动文本
order: 20
group:
  title: 信息展示
  order: 5
---

# MarqueeText 滚动文本

直接共享 DSH 原生 `MarqueeText` 与 `useHoverMarquee`：静止时单行省略号截断，鼠标悬停在所在行上时以 30px/s 匀速平滑滚到文字末端并在遮挡侧渐隐，移出后立即复位。触摸指针与短于溢出阈值的文本不触发滚动，并尊重减少动态效果偏好。

## 悬停滚动长标题

将鼠标停留在下方窄卡片行上，观察截断的角色卡或世界书长名称平滑滚动显示完整内容。

```tsx
import React from 'react'
import { Badge, Card, Inline, MarqueeText, Stack, useHoverMarquee } from '@dsh-tavern/ui'

function MarqueeRow({ title, tag }: { title: string; tag: string }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const hover = useHoverMarquee(ref)

  return (
    <div
      {...hover}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        padding: '8px 10px',
        borderRadius: 'var(--dsw-radius-md)',
        background: 'var(--dsw-alias-bg-module-platform)',
        maxWidth: 260,
      }}
    >
      <MarqueeText ref={ref} style={{ flex: 1, minWidth: 0 }}>
        {title}
      </MarqueeText>
      <Badge tone="neutral">{tag}</Badge>
    </div>
  )
}

export default function Demo() {
  return (
    <Stack gap={8}>
      <MarqueeRow title="林舟 · 夜航来信（北岸防波堤灯塔与周五客轮扩展剧情线）" tag="人物卡" />
      <MarqueeRow title="旧城档案馆：三十年前海难剪报与码头守则全集" tag="世界书" />
    </Stack>
  )
}
```

## API

| 参数 / Hook        | 说明                                                   | 类型                                            | 默认值 |
| ------------------ | ------------------------------------------------------ | ----------------------------------------------- | ------ |
| `MarqueeText`      | 支持 `ref` 转发的单行截断文本容器                      | `ForwardRefExoticComponent<MarqueeTextProps>`   | —      |
| `useHoverMarquee`  | 传入文本 `ref` 与可选 `{ hold }`，返回行的指针事件对象 | `(ref, options?) => { onPointerEnter, onPointerLeave }` | — |
