---
title: DiffBlock 差异对比
order: 14
group:
  title: 信息展示
  order: 5
---

# DiffBlock 差异对比

从子入口 `@dsh-tavern/ui/blocks` 导入，直接共享 DSH 原生 `DiffBlock`（宿主模式由 `@deepseek-ai/dsh-client-ui-primitives` 提供）：支持按行增删高亮、超长折叠展开与一键复制。非常适合酒馆润色前后文本对比（`polish-compare`）与世界书版本修订检视。

## 润色前后文本对比

```tsx
import React from 'react'
import { DiffBlock } from '@dsh-tavern/ui/blocks'

const labels = {
  copy: '复制',
  copied: '已复制',
  collapseAria: '收起中间未改动行',
  expandAria: (n: number) => `展开 ${n} 行`,
  collapse: '收起',
  expand: (n: number) => `展开 ${n} 行`,
}

export default function Demo() {
  return (
    <DiffBlock
      labels={labels}
      diffs={[
        {
          path: '润色对比 · 第 6 回合回复.md',
          oldText: '林舟看着海面说：船要开了，快走吧。\n雾很大，看不清灯塔。',
          newText: '林舟望向起雾的防波堤，压低声音：“夜航船要解缆了，再不走就赶不上。”\n远处灯塔的微光在雾里明灭了一瞬。',
        },
      ]}
    />
  )
}
```

## API

| 参数      | 说明                                         | 类型              | 默认值 |
| --------- | -------------------------------------------- | ----------------- | ------ |
| diffs     | 改动块列表 `{ path, oldText, newText }[]`    | `DiffHunk[]`      | 必填   |
| labels    | 本地化工具栏与折叠文案                       | `DiffBlockLabels` | 必填   |
| maxLines  | 超过行数时自动折叠中间内容                   | `number`          | `16`   |
| className | 外层布局类名                                 | `string`          | —      |
