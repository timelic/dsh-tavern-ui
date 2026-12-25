---
title: Alert 提示
order: 1
group:
  title: 状态反馈
  order: 6
---

# Alert 提示

持久保留在页面上的状态提示。`info` 沿用 DSH 行内通知的无描边浅灰底面；`success`、`warning` 与 `error` 采用克制的透明色阶、0.5px 细描边与专属图标。短暂操作反馈请使用 [Toast](/components/toast)。

## 四种语义色调

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack>
      <UI.Alert>设置仅在当前对话中生效。</UI.Alert>
      <UI.Alert tone="success">预设已保存。</UI.Alert>
      <UI.Alert tone="warning">切换人物卡后需要重新绑定世界书。</UI.Alert>
      <UI.Alert tone="error">保存失败，草稿仍在。请检查连接后重试。</UI.Alert>
    </UI.Stack>
  )
}
```

## 带标题与可关闭提示

较长说明使用 `title` 建立信息层级，配合 `closable` 与 `onClose` 允许用户手动收起。

```tsx
import React from 'react'
import { Alert, Button, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [visible, setVisible] = React.useState(true)
  return (
    <Stack gap={12}>
      {visible ? (
        <Alert
          tone="warning"
          title="后台模型尚未配置"
          closable
          onClose={() => setVisible(false)}
        >
          记忆整理与后台摘要任务将暂停执行，直到你在「模型」分组中指定可用模型。
        </Alert>
      ) : (
        <div>
          <Button variant="outline" size="sm" onClick={() => setVisible(true)}>
            重新显示提示
          </Button>
        </div>
      )}
      <Alert tone="info" title="本地预览模式">
        本页数据全部来自合成示例，刷新浏览器后自动重置，不会写入宿主酒馆。
      </Alert>
    </Stack>
  )
}
```

## 带操作按钮（DSH 重试通知模式）

通过 `action` 在提示右侧放置就地操作按钮，单行提示自动垂直居中对齐，对应 DSH `FailureNotice` 交互模式。

```tsx
import React from 'react'
import { Alert, Button, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [retrying, setRetrying] = React.useState(false)
  const [ok, setOk] = React.useState(false)
  function retry() {
    setRetrying(true)
    setTimeout(() => {
      setRetrying(false)
      setOk(true)
    }, 600)
  }
  return (
    <Stack gap={8}>
      {ok ? (
        <Alert
          tone="success"
          action={
            <Button variant="ghost" size="sm" onClick={() => setOk(false)}>
              模拟失败
            </Button>
          }
        >
          已恢复与酒馆后端的连接。
        </Alert>
      ) : (
        <Alert
          tone="error"
          action={
            <Button variant="outline" size="sm" loading={retrying} onClick={retry}>
              重试
            </Button>
          }
        >
          世界书同步失败，本地草稿已保留。
        </Alert>
      )}
    </Stack>
  )
}
```

## API

| 参数       | 说明                                                 | 类型                                          | 默认值       |
| ---------- | ---------------------------------------------------- | --------------------------------------------- | ------------ |
| tone       | 语义色调；`error` 用 `role="alert"`，其余用 `status` | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'`     |
| title      | 可选粗体标题，开启多行顶部对齐排版                   | `ReactNode`                                   | —            |
| action     | 右侧操作区（如重试按钮）                             | `ReactNode`                                   | —            |
| closable   | 是否显示关闭按钮（需配合 `onClose`）                 | `boolean`                                     | `false`      |
| closeLabel | 关闭按钮读屏名称                                     | `string`                                      | `'关闭提示'` |
| onClose    | 关闭按钮回调                                         | `() => void`                                  | —            |
| children   | 提示正文                                             | `ReactNode`                                   | 必填         |
