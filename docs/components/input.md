---
title: Input 输入框
order: 1
group:
  title: 表单输入
  order: 2
---

# Input 输入框

基于 DSH 原生单行文本输入（桌面端 `border-box` 32px 外框高，支持 `--dsh-ui-control-height-md`；0.5px 细描边、聚焦仅高亮品牌描边色；触屏粗指针端最小高度自动抬升至 44px `--dsh-ui-touch-target-min` 并抬升至 16px 字号避免页面缩放）封装，自动串联 `<Field>` 无障碍上下文，并完整保留原生 `<input>` 事件（`onChange` 传出原生 `ChangeEvent<HTMLInputElement>`）与 `ref`。

## 基础用法

编辑玩家称呼，预览会随输入内容更新。清空后使用默认称呼。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [name, setName] = React.useState('阿舟')
  const id = React.useId()
  return (
    <UI.Stack gap={8}>
      <UI.SettingRow title="玩家称呼" description="用于替换开场白中的玩家名">
        <UI.Input
          aria-label="玩家称呼"
          value={name}
          maxLength={16}
          placeholder="输入称呼"
          onChange={(e) => setName(e.target.value)}
          aria-describedby={id}
        />
      </UI.SettingRow>
      <div id={id}>
        <UI.Alert>{name.trim() || '你'}，还赶得上最后一班船。</UI.Alert>
      </div>
      <UI.SettingRow title="角色名" description="由人物卡指定">
        <UI.Input aria-label="角色名" value="林舟" disabled />
      </UI.SettingRow>
    </UI.Stack>
  )
}
```

## 前置图标与只读态

需要搜索清空能力请直接使用 [SearchInput](/components/searchinput)；需要多行正文编辑请使用 [Textarea](/components/textarea)。

```tsx
import React from 'react'
import { Icon, Input, Section, SettingRow } from '@dsh-tavern/ui'

export default function Demo() {
  const [alias, setAlias] = React.useState('渡口守塔人')
  return (
    <Section title="角色档案">
      <SettingRow title="自定义别名" description="留空时显示原名">
        <Input
          aria-label="自定义别名"
          icon={<Icon name="edit" size={14} />}
          value={alias}
          placeholder="输入别名"
          onChange={(e) => setAlias(e.target.value)}
        />
      </SettingRow>
      <SettingRow title="人物卡标识" description="只读，可用于复制">
        <Input aria-label="人物卡标识" value="card_ferry_01" readOnly />
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数        | 说明                                                        | 类型                                  | 默认值  |
| ----------- | ----------------------------------------------------------- | ------------------------------------- | ------- |
| icon        | 前置 16px 图标节点                                          | `ReactNode`                           | —       |
| value       | 受控输入值                                                  | `string`                              | —       |
| defaultValue | 非受控初始值                                               | `string`                              | —       |
| onChange    | 原生输入变化事件回调（保留 `ChangeEvent<HTMLInputElement>`） | `ChangeEventHandler<HTMLInputElement>` | —       |
| placeholder | 空态占位文字                                                | `string`                              | —       |
| disabled    | 禁用输入（在 `<Field disabled>` 内自动继承）                | `boolean`                             | `false` |
| readOnly    | 只读状态                                                    | `boolean`                             | `false` |
| ...rest     | 透传原生 `<input>` 属性与 `ref`（公开类型 `InputProps`）    | `InputHTMLAttributes<HTMLInputElement>` | —     |
