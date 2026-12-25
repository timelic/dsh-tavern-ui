---
title: ConfirmDialog & PromptDialog
order: 9
group:
  title: 菜单与浮层
  order: 3
---

# ConfirmDialog & PromptDialog

基于 DSH 原生 `Dialog`（`Modal`）的业务薄封装，与高危勾选确认 `RiskConfirmation` 共同构成酒馆三层弹窗梯队：
- **`ConfirmDialog`**：普通确认与删除确认，内置异步 `loading`、内联报错与可选「以后不再显示」复选框。
- **`PromptDialog`**：替代 Electron 不支持的 `window.prompt`，内置自动聚焦选中、校验、IME 安全回车与异步提交态。

## 删除确认与重命名输入

```tsx
import React from 'react'
import { Button, ConfirmDialog, Inline, PromptDialog, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [promptOpen, setPromptOpen] = React.useState(false)
  const [name, setName] = React.useState('渡口守灯人')
  const [status, setStatus] = React.useState('点击下方按钮体验两种弹窗')

  return (
    <Stack gap={12}>
      <Inline gap={8}>
        <Button variant="outline" onClick={() => setPromptOpen(true)}>
          重命名人物卡
        </Button>
        <Button variant="outline" danger onClick={() => setConfirmOpen(true)}>
          删除预设
        </Button>
      </Inline>
      <Text variant="caption" tone="tertiary">
        当前名称：{name} · {status}
      </Text>

      <ConfirmDialog
        open={confirmOpen}
        title="删除「灯塔慢叙事预设」？"
        description="删除后该预设会移出列表，已开始的会话配置不受影响。"
        tone="danger"
        confirmLabel="删除"
        dontAskAgainLabel="以后不再显示"
        onClose={() => setConfirmOpen(false)}
        onConfirm={async ({ dontAskAgain }) => {
          await new Promise((r) => window.setTimeout(r, 400))
          setStatus(dontAskAgain ? '已删除（并记住不再提示）' : '已删除')
        }}
      />

      <PromptDialog
        open={promptOpen}
        title="重命名人物卡"
        description="请输入新名称（最多 24 字）。"
        initialValue={name}
        maxLength={24}
        placeholder="输入人物卡名称…"
        validate={(v) => (v.length < 2 ? '名称至少需要 2 个字符' : undefined)}
        onClose={() => setPromptOpen(false)}
        onSubmit={async (next) => {
          await new Promise((r) => window.setTimeout(r, 300))
          setName(next)
          setStatus(`已重命名为「${next}」`)
        }}
      />
    </Stack>
  )
}
```

## 弹窗内嵌浮层（Esc 逐层关闭）

在 `Dialog` 内展开 `Combobox` 后，第一次按 `Esc` 只关闭下拉列表，焦点回到触发器；第二次按 `Esc` 再关闭弹窗。

<code src="../../demos/NestedDialog.tsx" iframe="340"></code>

## API

### ConfirmDialog

| 参数              | 说明                             | 类型                                              | 默认值      |
| ----------------- | -------------------------------- | ------------------------------------------------- | ----------- |
| open              | 是否打开                         | `boolean`                                         | 必填        |
| title             | 弹窗标题                         | `string`                                          | 必填        |
| description       | 确认后果说明                     | `ReactNode`                                       | —           |
| tone              | 普通或危险确认样式               | `'default' \| 'danger'`                           | `'default'` |
| confirmLabel      | 确认按钮文案                     | `string`                                          | `'确认'`    |
| cancelLabel       | 取消按钮文案                     | `string`                                          | `'取消'`    |
| dontAskAgainLabel | 可选「以后不再显示」复选框文案   | `string`                                          | —           |
| onConfirm         | 确认回调，支持异步与抛出错误展示 | `({ dontAskAgain }) => void \| Promise<void>`     | 必填        |
| onClose           | 关闭回调                         | `() => void`                                      | 必填        |

### PromptDialog

| 参数         | 说明                         | 类型                                    | 默认值   |
| ------------ | ---------------------------- | --------------------------------------- | -------- |
| open         | 是否打开                     | `boolean`                               | 必填     |
| title        | 弹窗标题                     | `string`                                | 必填     |
| initialValue | 初始值                       | `string`                                | `''`     |
| allowEmpty   | 是否允许空字符串提交         | `boolean`                               | `false`  |
| validate     | 提交前校验，返回错误文案阻止 | `(value: string) => string \| undefined`| —        |
| onSubmit     | 提交回调，支持异步与报错展示 | `(value: string) => void \| Promise<void>` | 必填  |
| onClose      | 关闭回调                     | `() => void`                            | 必填     |
