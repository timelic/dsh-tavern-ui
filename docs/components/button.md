---
title: Button 按钮
order: 1
group:
  title: 按钮与图标
  order: 1
---

# Button 按钮

用于触发即时操作。每个操作区域只保留一个 `primary` 主按钮，次要动作使用 `outline` 或 `ghost`，删除等高风险动作配合 `danger` 属性。

## 基础用法

```tsx
import React from 'react'
import { Button, Inline, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [result, set] = React.useState('请选择操作')
  return (
    <Stack>
      <Inline>
        <Button variant="primary" onClick={() => set('开始游戏 · 进入开场')}>
          开始游戏
        </Button>
        <Button variant="outline" onClick={() => set('导入人物卡 · 示例不会读取本地文件')}>
          导入人物卡
        </Button>
        <Button variant="ghost" onClick={() => set('请选择操作')}>
          取消
        </Button>
        <Button variant="outline" danger onClick={() => set('已请求删除当前存档')}>
          删除
        </Button>
      </Inline>
      <small role="status">{result}</small>
    </Stack>
  )
}
```

## 尺寸与图标

`md`（36px）用于常规表单与弹窗底栏，`sm`（28px）用于紧凑工具栏、卡片底部和设置行。

```tsx
import React from 'react'
import { Button, Icon, IconButton, Inline, Stack } from '@dsh-tavern/ui'

export default () => (
  <Stack gap={12}>
    <Inline>
      <Button variant="outline" icon={<Icon name="plus" />}>
        新建
      </Button>
      <Button variant="outline" size="sm">
        编辑
      </Button>
      <IconButton name="settings" label="设置" />
      <Button disabled>不可用</Button>
    </Inline>
    <Inline>
      <Button variant="primary" size="sm" icon={<Icon name="copy" size={14} />}>
        复制配置
      </Button>
      <Button variant="outline" size="sm" icon={<Icon name="refresh" size={14} />}>
        重试
      </Button>
      <Button variant="outline" size="sm" danger icon={<Icon name="trash" size={14} />}>
        清空记录
      </Button>
      <Button variant="outline" size="sm" disabled>
        禁用描边
      </Button>
    </Inline>
  </Stack>
)
```

## 提交反馈

<code src="../../demos/Save.tsx"></code>

## API

公开类型由本库自主维护（`ButtonProps`、`ButtonVariant`、`ButtonSize`），透传原生 `<button>` 属性与 `ref`。

| 参数     | 说明                                               | 类型                                             | 默认值     |
| -------- | -------------------------------------------------- | ------------------------------------------------ | ---------- |
| variant  | 视觉变体，沿用 DSH 按钮色系                        | `'primary' \| 'outline' \| 'ghost' \| 'toolbar'` | `'ghost'`  |
| size     | 高度与圆角规格（`md` 36px/12px，`sm` 28px/8px）    | `'md' \| 'sm'`                                   | `'md'`     |
| icon     | 前置 16px 图标节点                                 | `ReactNode`                                      | —          |
| danger   | 危险操作配色（使用 DSH 错误态 0.5px 描边与悬停底） | `boolean`                                        | `false`    |
| loading  | 显示加载动画并禁用点击，同步设置 `aria-busy`       | `boolean`                                        | `false`    |
| block    | 撑满父容器宽度（`width: 100%`）                    | `boolean`                                        | `false`    |
| disabled | 禁用状态（40% 不透明度）                           | `boolean`                                        | `false`    |
| type     | 原生按钮类型                                       | `'button' \| 'submit' \| 'reset'`                | `'button'` |
| ...rest  | 透传原生 `<button>` 属性与 `ref`                   | `ButtonHTMLAttributes<HTMLButtonElement>`        | —          |
