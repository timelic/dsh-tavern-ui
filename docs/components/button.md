---
title: Button 按钮
order: 1
group:
  title: 按钮与图标
  order: 1
---

# Button 按钮

用于触发即时操作。每个操作区域最多保留一个 `primary` 主按钮，常规次动作使用默认的 `secondary`，轻量强调入口用 `soft`，工具栏与行尾辅助动作使用 `ghost`，破坏性动作配合 `danger` 属性。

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
        <Button onClick={() => set('导入人物卡 · 默认 secondary')}>
          导入人物卡
        </Button>
        <Button variant="soft" onClick={() => set('绑定世界书 · 轻量高亮入口')}>
          绑定世界书
        </Button>
        <Button variant="ghost" onClick={() => set('请选择操作')}>
          取消
        </Button>
        <Button variant="ghost" danger onClick={() => set('已请求删除当前存档')}>
          删除
        </Button>
      </Inline>
      <small role="status">{result}</small>
    </Stack>
  )
}
```

## 尺寸与图标

`md`（32px）用于常规表单、工具栏主操作与弹窗底栏，`sm`（28px）用于紧凑行内、卡片底部和设置行。

```tsx
import React from 'react'
import { Button, Icon, IconButton, Inline, Stack } from '@dsh-tavern/ui'

export default () => (
  <Stack gap={12}>
    <Inline>
      <Button icon={<Icon name="plus" />}>新建</Button>
      <Button size="sm">编辑</Button>
      <IconButton name="settings" label="设置" />
      <Button disabled>不可用</Button>
    </Inline>
    <Inline>
      <Button variant="primary" size="sm" icon={<Icon name="copy" size={14} />}>
        复制配置
      </Button>
      <Button size="sm" icon={<Icon name="refresh" size={14} />}>
        重试
      </Button>
      <Button variant="ghost" size="sm" danger icon={<Icon name="trash" size={14} />}>
        清空记录
      </Button>
      <Button size="sm" disabled>
        禁用态
      </Button>
    </Inline>
  </Stack>
)
```

## 提交反馈

<code src="../../demos/Save.tsx"></code>

## API

公开类型由本库自主维护（`ButtonProps`、`ButtonVariant`、`ButtonSize`），透传原生 `<button>` 属性与 `ref`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| variant | 语义层级（`outline`/`toolbar` 为已废弃兼容别名） | `'primary' \| 'secondary' \| 'soft' \| 'ghost'` | `'secondary'` |
| size | 高度与圆角规格（`md` 32px/8px，`sm` 28px/6px） | `'md' \| 'sm'` | `'md'` |
| icon | 前置图标节点 | `ReactNode` | — |
| danger | 危险操作配色（列表用 `ghost + danger`，确认弹窗主按钮用 `primary + danger`） | `boolean` | `false` |
| loading | 显示加载动画并禁用点击，同步设置 `aria-busy` | `boolean` | `false` |
| block | 撑满父容器宽度（`width: 100%`） | `boolean` | `false` |
| pill | 全圆角胶囊形态 | `boolean` | `false` |
| disabled | 禁用状态 | `boolean` | `false` |
| type | 原生按钮类型 | `'button' \| 'submit' \| 'reset'` | `'button'` |
| ...rest | 透传原生 `<button>` 属性与 `ref` | `ButtonHTMLAttributes<HTMLButtonElement>` | — |
