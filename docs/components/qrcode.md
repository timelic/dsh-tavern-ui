---
title: QrCode 二维码
order: 23
group:
  title: 信息展示
  order: 5
---

# QrCode 二维码

直接共享 SeekBuddy DSH 扩展 `QrCode`：单路径 SVG 绘制（避免上千个 `rect` 导致卡顿），明暗主题下均保留 4 模块白色静区确保扫码识别率，内容为空或超过 666 字节时自动回退至 `fallback`。适合手机扫码直连局域网酒馆或分享人物卡链接。

## 局域网访问二维码

```tsx
import React from 'react'
import { Card, Input, Inline, QrCode, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [url, setUrl] = React.useState('http://192.168.1.24:6007/examples/cards/')

  return (
    <Stack gap={12}>
      <Input aria-label="二维码内容" value={url} onChange={(e) => setUrl(e.target.value)} />
      <Card padding="md" style={{ alignSelf: 'flex-start' }}>
        <Inline gap={16}>
          <QrCode
            text={url}
            size={148}
            label="手机扫码访问酒馆预览"
            fallback={
              <Text variant="caption" tone="tertiary">
                请输入有效链接以生成二维码
              </Text>
            }
          />
          <Stack gap={4} style={{ maxWidth: 180 }}>
            <Text variant="secondaryStrong">手机扫码预览</Text>
            <Text variant="caption" tone="tertiary">
              深浅色模式下均保留高对比白底静区，保证扫码稳定。
            </Text>
          </Stack>
        </Inline>
      </Card>
    </Stack>
  )
}
```

## API

| 参数      | 说明                                         | 类型        | 默认值 |
| --------- | -------------------------------------------- | ----------- | ------ |
| text      | 编码内容（UTF-8 字节模式，最多 666 字节）    | `string`    | 必填   |
| label     | 无障碍名称                                   | `string`    | 必填   |
| size      | 边长（px）                                   | `number`    | `180`  |
| fallback  | 文本为空或超长无法编码时的回退节点           | `ReactNode` | —      |
| className | 额外类名                                     | `string`    | —      |
