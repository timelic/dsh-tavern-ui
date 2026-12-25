---
title: Upload 文件上传
order: 9
group:
  title: 表单输入
  order: 2
---

# Upload 文件上传

直接共享 SeekBuddy DSH 扩展 `Upload`：支持按钮与拖拽区两种布局，内置 `accept`、`maxSize`、`maxCount` 校验、传输进度、失败重试与中止信号（`AbortSignal`），不包含网络层逻辑，适合人物卡、存档、世界书与资产包导入。

## 拖拽导入区（dragger）

```tsx
import React from 'react'
import { Upload, type UploadItem } from '@dsh-tavern/ui'

export default function Demo() {
  const [items, setItems] = React.useState<UploadItem[]>([
    { uid: '1', name: 'linzhou-card-v2.png', size: 1_280_400, status: 'done', percent: 100 },
    { uid: '2', name: 'harbor-worldbook.json', size: 24_600, status: 'done', percent: 100 },
  ])

  return (
    <Upload
      layout="dragger"
      multiple
      accept=".png,.json,.zip"
      items={items}
      onChange={setItems}
      upload={async (_file, { onProgress }) => {
        onProgress(50)
        await new Promise((r) => setTimeout(r, 200))
        onProgress(100)
        return { ok: true }
      }}
      labels={{
        trigger: '点击或拖拽导入人物卡、世界书与资产包',
        hint: '支持 .png / .json / .zip（预览环境仅本地模拟）',
        list: '已选导入文件',
        remove: '移除文件',
        retry: '重试导入',
        uploading: '导入中',
        done: '已就绪',
        error: '导入失败',
      }}
    />
  )
}
```

## 紧凑按钮模式（button）

```tsx
import React from 'react'
import { Upload, type UploadItem } from '@dsh-tavern/ui'

export default function Demo() {
  const [items, setItems] = React.useState<UploadItem[]>([
    { uid: 'err-1', name: 'broken-preset.json', size: 8400, status: 'error', percent: 30, error: 'JSON 解析失败' },
  ])

  return (
    <Upload
      layout="button"
      accept=".json"
      items={items}
      onChange={setItems}
      upload={async (_file, { onProgress }) => {
        onProgress(100)
        return { ok: true }
      }}
      labels={{
        trigger: '选择预设 JSON',
        hint: '单个文件不超过 2 MB',
        list: '预设文件列表',
        remove: '移除',
        retry: '重试',
        uploading: '读取中',
        done: '已导入',
        error: '导入失败',
      }}
    />
  )
}
```

## API

| 参数         | 说明                                   | 类型                                                      | 默认值     |
| ------------ | -------------------------------------- | --------------------------------------------------------- | ---------- |
| layout       | 触发区样式                             | `'button' \| 'dragger'`                                   | `'button'` |
| accept       | 允许的文件扩展名或 MIME                | `string`                                                  | —          |
| multiple     | 是否允许多选                           | `boolean`                                                 | `false`    |
| maxCount     | 列表最大数量（`1` 时新文件自动替换）   | `number`                                                  | —          |
| maxSize      | 单文件字节上限                         | `number`                                                  | —          |
| items        | 受控文件列表                           | `UploadItem[]`                                            | —          |
| upload       | 自定义上传函数，支持进度与 `signal`    | `(file, { onProgress, signal }) => Promise<unknown>`      | 必填       |
| onChange     | 文件列表变化回调                       | `(items: UploadItem[]) => void`                           | —          |
| onReject     | 校验拒绝回调（`accept`/`size`/`count`）| `(rejections: UploadRejection[]) => void`                 | —          |
| labels       | 本地化文案对象                         | `UploadLabels`                                            | 必填       |
