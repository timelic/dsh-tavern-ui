---
title: FileTypeIcon 文件图标
order: 17
group:
  title: 信息展示
  order: 5
---

# FileTypeIcon 文件图标

从子入口 `@dsh-tavern/ui/blocks` 导入，直接共享 DSH 原生 `FileTypeIcon`（及辅助函数 `classifyFileType`、`fileExtension`）：根据文件名或显式类别绘制 28px 文件与文件夹图标，覆盖常见媒体、文档与 48 种代码/配置类型，适合附件卡片与资产包文件列表。

## 按文件名自动识别

```tsx
import React from 'react'
import { Card, Grid, Inline, Text } from '@dsh-tavern/ui'
import { FileTypeIcon, fileExtension } from '@dsh-tavern/ui/blocks'

const files = [
  'linzhou-card.png',
  'worldbook.json',
  'stage-script.ts',
  'story-guide.md',
  'assets-pack.zip',
  'dialogue.pdf',
]

export default function Demo() {
  return (
    <Grid columns={2} gap={10}>
      {files.map((name) => (
        <Card key={name} padding="sm">
          <Inline gap={10}>
            <FileTypeIcon path={name} />
            <div>
              <Text variant="secondaryStrong" as="div">
                {name}
              </Text>
              <Text variant="caption" tone="tertiary">
                .{fileExtension(name).toUpperCase()}
              </Text>
            </div>
          </Inline>
        </Card>
      ))}
    </Grid>
  )
}
```

## 显式类别（kind）

```tsx
import React from 'react'
import { Inline } from '@dsh-tavern/ui'
import { FileTypeIcon } from '@dsh-tavern/ui/blocks'

export default function Demo() {
  return (
    <Inline gap={12}>
      <FileTypeIcon kind="folder" />
      <FileTypeIcon kind="image" />
      <FileTypeIcon kind="markdown" />
      <FileTypeIcon kind="video" />
      <FileTypeIcon kind="other" />
    </Inline>
  )
}
```

## API

| 参数      | 说明                                 | 类型           | 默认值 |
| --------- | ------------------------------------ | -------------- | ------ |
| path      | 文件路径或文件名（与 `kind` 二选一） | `string`       | —      |
| kind      | 显式文件类别（如 `'folder'`、`'image'`） | `FileTypeKind` | —  |
| size      | 渲染尺寸（px）                       | `number`       | `28`   |
| className | 额外类名                             | `string`       | —      |
