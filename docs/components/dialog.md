---
title: Dialog 对话框
order: 4
group:
  title: 菜单与浮层
  order: 3
---

# Dialog 对话框

直接导出 DSH 原生 `Modal`（28px 面板圆角、焦点陷阱、顶层 Esc 栈管理与关闭后自动归还焦点）。使用 `data-modal-autofocus` 标记弹窗内的初始聚焦控件。

## 表单编辑

打开弹窗后自动聚焦输入框，按 Esc 取消，按 Enter 或点击确认保存，空白称呼无法提交。

<code src="../../demos/Dialog.tsx" iframe="340"></code>

## 危险操作确认

通过 `tone="warning"` 在标题展示 DSH 警告图标，操作按钮搭配 `variant="outline" danger`。

<code src="../../demos/ConfirmDialog.tsx" iframe="320"></code>

## API

| 参数         | 说明                                 | 类型                    | 默认值 |
| ------------ | ------------------------------------ | ----------------------- | ------ |
| open         | 是否打开对话框                       | `boolean`               | 必填   |
| onClose      | 点击遮罩、关闭按钮或按 Esc 回调      | `() => void`            | 必填   |
| title        | 标题文案                             | `string`                | —      |
| description  | 标题下方的简短说明                   | `ReactNode`             | —      |
| closeLabel   | 右上角关闭按钮的读屏名称             | `string`                | —      |
| tone         | 设为 `'warning'` 时显示警告标题样式  | `'default' \| 'warning'` | `'default'` |
| footer       | 底部操作按钮区                       | `ReactNode`             | —      |
| children     | 弹窗主体内容                         | `ReactNode`             | —      |
