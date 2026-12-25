---
title: ErrorBoundary 错误边界
order: 12
group:
  title: 状态反馈
  order: 6
---

# ErrorBoundary 错误边界

隔离单个卡片、折叠区或插件面板的 React 渲染异常：当子树抛错时原地降级为 `FailureNotice` 并提供一键重试，避免整页白屏。支持 `resetKeys` 在切换条目时自动恢复。

## 局部崩溃隔离与重试

```tsx
import React from 'react'
import { Button, ErrorBoundary, Section, SettingRow, Stack, Text } from '@dsh-tavern/ui'

function FragilePanel({ broken }: { broken: boolean }) {
  if (broken) throw new Error('解析素材包元数据失败：缺少 version 字段')
  return <Text variant="secondary">面板渲染正常：已载入 12 组立绘与 3 首背景音乐。</Text>
}

export default function Demo() {
  const [broken, setBroken] = React.useState(false)

  return (
    <Stack gap={12}>
      <Section title="素材包详情" variant="settings">
        <SettingRow title="模拟渲染异常">
          <Button size="sm" variant="outline" danger onClick={() => setBroken(true)}>
            触发崩溃
          </Button>
        </SettingRow>
        <div style={{ padding: '12px 16px' }}>
          <ErrorBoundary
            message="素材包详情暂时无法显示"
            resetKeys={[broken]}
            onReset={() => setBroken(false)}
          >
            <FragilePanel broken={broken} />
          </ErrorBoundary>
        </div>
      </Section>
    </Stack>
  )
}
```

## API

| 参数       | 说明                                   | 类型                                                      | 默认值               |
| ---------- | -------------------------------------- | --------------------------------------------------------- | -------------------- |
| children   | 受保护的子树                           | `ReactNode`                                               | 必填                 |
| message    | 默认 `FailureNotice` 标题文案          | `string`                                                  | `'这一项暂时无法显示'` |
| retryLabel | 重试按钮文案                           | `string`                                                  | `'重试'`             |
| resetKeys  | 任意元素变化时自动清除错误并重新渲染   | `readonly unknown[]`                                      | —                    |
| fallback   | 自定义降级渲染函数                     | `({ error, reset }) => ReactNode`                         | —                    |
| onError    | 捕获异常回调                           | `(error: Error, info: ErrorInfo) => void`                 | —                    |
| onReset    | 点击重试时的回调                       | `() => void`                                              | —                    |
