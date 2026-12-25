---
title: Progress & Meter 进度与配额
order: 11
group:
  title: 状态反馈
  order: 6
---

# Progress & Meter 进度与配额

借鉴 Base UI `Progress` 与 `Meter` 语义分离：
- **`Progress`**：用于确定态或不确定态任务进度（导入导出上传、上下文压缩、素材生成）。
- **`Meter`**：用于多段占比与配额计量（上下文窗口构成、本地存储占用）。

## 任务进度与上下文配额

```tsx
import React from 'react'
import { Button, Inline, Meter, Progress, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [pct, setPct] = React.useState(64)

  return (
    <Stack gap={20}>
      <Progress
        label="导入素材包（海边小镇.zip）"
        value={pct}
        showValue
        tone={pct >= 100 ? 'success' : 'accent'}
      />
      <Inline gap={8}>
        <Button size="sm" variant="outline" onClick={() => setPct((v) => Math.max(0, v - 20))}>
          -20%
        </Button>
        <Button size="sm" variant="outline" onClick={() => setPct((v) => Math.min(100, v + 20))}>
          +20%
        </Button>
      </Inline>

      <Progress label="正在压缩前后台上下文…" size="sm" showValue />

      <Meter
        label="上下文窗口占用"
        max={128000}
        summary="54.2k / 128k"
        segments={[
          { id: 'sys', label: '系统与人物卡', value: 14200, tone: 'accent' },
          { id: 'wb', label: '世界书命中', value: 11800, tone: 'done' },
          { id: 'chat', label: '近期对话', value: 28200, tone: 'success' },
        ]}
      />
    </Stack>
  )
}
```

## API

### Progress

| 参数      | 说明                             | 类型                                         | 默认值     |
| --------- | -------------------------------- | -------------------------------------------- | ---------- |
| label     | 进度名称（用于可见标题与无障碍） | `string`                                     | 必填       |
| value     | 当前值；省略或 `null` 为不确定态 | `number \| null`                             | —          |
| max       | 最大值                           | `number`                                     | `100`      |
| showValue | 显示百分比或自定义右侧文案       | `boolean \| ReactNode`                       | `false`    |
| tone      | 语义色调                         | `'accent' \| 'success' \| 'warning' \| 'error'` | `'accent'` |
| size      | 轨道高度                         | `'sm' \| 'md'`                               | `'md'`     |

### Meter

| 参数       | 说明                     | 类型             | 默认值 |
| ---------- | ------------------------ | ---------------- | ------ |
| label      | 计量条名称               | `string`         | 必填   |
| max        | 配额上限                 | `number`         | 必填   |
| segments   | 分段数据 `{ id, label, value, tone? }[]` | `MeterSegment[]` | 必填 |
| summary    | 右侧汇总读数             | `ReactNode`      | —      |
| showLegend | 是否展示下方图例         | `boolean`        | `true` |
