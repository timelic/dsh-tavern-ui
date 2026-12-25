---
title: ConnectionIndicator 连接状态
order: 8
group:
  title: 状态反馈
  order: 6
---

# ConnectionIndicator 连接状态

直接共享 DSH 原生 `ConnectionIndicator`：行内连接恢复提示胶囊，覆盖 `disconnected`（断线可点击重试）、`connecting`（旋转状态点 + 500ms 动态省略点）与 `recovered`（绿色已恢复确认），出现淡入、卸载淡出 150ms。

## 断线、重连与恢复状态切换

```tsx
import React from 'react'
import { ConnectionIndicator, SegmentedControl, Stack, type ConnectionIndicatorState } from '@dsh-tavern/ui'

export default function Demo() {
  const [state, setState] = React.useState<ConnectionIndicatorState>('disconnected')

  return (
    <Stack gap={14}>
      <SegmentedControl
        id="conn-state"
        label="模拟连接状态"
        value={state}
        onChange={setState}
        options={[
          { value: 'disconnected', label: '已断开' },
          { value: 'connecting', label: '重连中' },
          { value: 'recovered', label: '已恢复' },
        ]}
      />
      <div style={{ minHeight: 32, display: 'flex', alignItems: 'center' }}>
        <ConnectionIndicator
          state={state}
          disconnectedLabel="连接已断开，点击重连"
          connectingLabel="正在重新连接"
          recoveredLabel="连接已恢复"
          reconnectActionLabel="立即重新连接"
          restartActionLabel="重新尝试连接"
          onReconnect={() => {
            setState('connecting')
            window.setTimeout(() => setState('recovered'), 1000)
          }}
        />
      </div>
    </Stack>
  )
}
```

## API

| 参数                 | 说明                                     | 类型                                         | 默认值 |
| -------------------- | ---------------------------------------- | -------------------------------------------- | ------ |
| state                | 当前连接状态；`undefined` 时淡出卸载     | `'disconnected' \| 'connecting' \| 'recovered' \| undefined` | 必填 |
| disconnectedLabel    | 断线状态文案                             | `string`                                     | 必填   |
| connectingLabel      | 重连中文案（自动附带动态点）             | `string`                                     | 必填   |
| recoveredLabel       | 恢复成功文案                             | `string`                                     | 必填   |
| reconnectActionLabel | 断线重试按钮无障碍名称                   | `string`                                     | 必填   |
| restartActionLabel   | 重连中重启尝试的无障碍名称               | `string`                                     | 必填   |
| onReconnect          | 点击重连回调                             | `() => void`                                 | 必填   |
