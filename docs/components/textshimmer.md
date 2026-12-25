---
title: TextShimmer 扫光加载
order: 7
group:
  title: 状态反馈
  order: 6
---

# TextShimmer 扫光加载

直接共享 DSH 原生 `TextShimmer`：以 15° 倾斜高光自左向右匀速扫过文字（首次等待 300ms → 扫动 1s → 静止 500ms），常用于模型思考中、记忆整理中或后台检索中的行内运行态提示，并在开启「减少动态效果」时自动退化为静态文字。

## 切换扫光状态

```tsx
import React from 'react'
import { Button, Inline, Stack, StateDot, Text, TextShimmer } from '@dsh-tavern/ui'

export default function Demo() {
  const [active, setActive] = React.useState(true)
  return (
    <Stack gap={12}>
      <Inline gap={8}>
        <StateDot state={active ? 'ongoing' : 'done'} />
        <TextShimmer active={active}>
          <Text variant="secondary" tone="secondary">
            {active ? '正在整理本局长期记忆并匹配世界书…' : '本局长期记忆已同步完成'}
          </Text>
        </TextShimmer>
      </Inline>
      <Button size="sm" variant="outline" onClick={() => setActive((v) => !v)} style={{ alignSelf: 'flex-start' }}>
        {active ? '模拟完成' : '重新运行'}
      </Button>
    </Stack>
  )
}
```

## API

| 参数      | 说明                               | 类型        | 默认值  |
| --------- | ---------------------------------- | ----------- | ------- |
| active    | 是否启用扫光动画                   | `boolean`   | `false` |
| children  | 参与扫光的文字或行内元素           | `ReactNode` | 必填    |
| className | 外层样式类名                       | `string`    | —       |
