---
title: DetailDocument 详情文档
order: 19
group:
  title: 信息展示
  order: 5
---

# DetailDocument 详情文档

从子入口 `@dsh-tavern/ui/markdown` 导入，直接共享 DSH 原生 `DetailDocument` 与 `useDetailDocumentLabels`：用于渲染较长的插件介绍、角色背景或指南文档，内置三行骨架屏加载态、可重试失败提示与超出最大高度后的键盘可滚动区域。

## 加载、就绪与失败重试三态

```tsx
import React from 'react'
import { SegmentedControl, Stack } from '@dsh-tavern/ui'
import { DetailDocument, useDetailDocumentLabels, type DetailDocumentState } from '@dsh-tavern/ui/markdown'

const doc = `### 角色卡背景说明

林舟常驻北岸灯塔值班室，记录每周五晚十点靠岸的夜航客轮。

- **推荐预设**：叙事预设（慢节奏对话）
- **绑定世界书**：\`渡口手记\`、\`夜航班次\`

> 首次进入场景时会自动注入开场白与海岸天气变量。`

export default function Demo() {
  const [mode, setMode] = React.useState<'found' | 'loading' | 'error'>('found')
  const labels = useDetailDocumentLabels({
    title: '角色卡详情文档',
    loading: '正在加载详情文档',
    retry: '重新加载',
    copy: '复制',
    copied: '已复制',
    codeBlock: '代码块',
    wrap: '自动换行',
    unwrap: '取消换行',
    footnotes: '脚注',
  })

  const state: DetailDocumentState =
    mode === 'loading'
      ? { status: 'loading' }
      : mode === 'error'
        ? { status: 'error', message: '读取详情文档失败：本地文件暂不可访问' }
        : { status: 'found', markdown: doc }

  return (
    <Stack gap={14}>
      <SegmentedControl
        id="detail-doc-state"
        label="文档状态"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'found', label: '已加载' },
          { value: 'loading', label: '骨架屏' },
          { value: 'error', label: '加载失败' },
        ]}
      />
      <DetailDocument state={state} labels={labels} onRetry={() => setMode('found')} />
    </Stack>
  )
}
```

## API

| 参数    | 说明                                                   | 类型                  | 默认值 |
| ------- | ------------------------------------------------------ | --------------------- | ------ |
| state   | `loading` / `found` / `none` / `error` 状态对象        | `DetailDocumentState` | 必填   |
| labels  | 通过 `useDetailDocumentLabels` 构建的引用稳定文案对象  | `DetailDocumentLabels`| 必填   |
| onRetry | 失败状态点击「重试」时的回调                           | `() => void`          | 必填   |
| images  | 解析文档内相对路径图片的映射器                         | `MarkdownPathImages`  | —      |
