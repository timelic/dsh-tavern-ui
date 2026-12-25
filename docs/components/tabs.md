---
title: Tabs 标签页
order: 6
group:
  title: 布局与分组
  order: 4
---

# Tabs 标签页

直接共享 SeekBuddy DSH 扩展 `Tabs`：遵循 WAI-ARIA Tabs 键盘交互规范（左右方向键、`Home`、`End` 切换并跳过禁用项），采用下划线指示条与可选计数角标，适合页面级与面板内多视图切换。

## 带计数角标与面板内容

```tsx
import React from 'react'
import { Tabs, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [active, setActive] = React.useState<'all' | 'active' | 'archived'>('all')
  return (
    <Tabs
      label="人物卡视图"
      size="md"
      activeKey={active}
      onChange={setActive}
      items={[
        {
          key: 'all',
          label: '全部角色',
          count: 8,
          children: (
            <div style={{ paddingTop: 12 }}>
              <Text variant="secondary" tone="secondary">
                展示全部 8 张人物卡，按最近游玩时间排序。
              </Text>
            </div>
          ),
        },
        {
          key: 'active',
          label: '进行中',
          count: 3,
          children: (
            <div style={{ paddingTop: 12 }}>
              <Text variant="secondary" tone="secondary">
                当前有 3 局正在进行中的会话。
              </Text>
            </div>
          ),
        },
        {
          key: 'archived',
          label: '已归档',
          count: 5,
          children: (
            <div style={{ paddingTop: 12 }}>
              <Text variant="secondary" tone="secondary">
                已归档 5 局历史存档，可随时复盘或分叉。
              </Text>
            </div>
          ),
        },
      ]}
    />
  )
}
```

## 尺寸与禁用项

```tsx
import React from 'react'
import { Stack, Tabs } from '@dsh-tavern/ui'

export default function Demo() {
  const [tab, setTab] = React.useState<'a' | 'b' | 'c'>('a')
  return (
    <Stack gap={16}>
      <Tabs
        label="紧凑标签"
        size="sm"
        activeKey={tab}
        onChange={setTab}
        items={[
          { key: 'a', label: '条目正文' },
          { key: 'b', label: '触发规则' },
          { key: 'c', label: '只读日志', disabled: true },
        ]}
      />
      <Tabs
        label="大号加粗标签"
        size="lg"
        bold
        activeKey={tab}
        onChange={setTab}
        items={[
          { key: 'a', label: '条目正文' },
          { key: 'b', label: '触发规则' },
        ]}
      />
    </Stack>
  )
}
```

## API

| 参数      | 说明                                         | 类型                       | 默认值 |
| --------- | -------------------------------------------- | -------------------------- | ------ |
| label     | 标签列表无障碍名称                           | `string`                   | 必填   |
| items     | 标签配置数组（`key`、`label`、`count`、`disabled`、`children`） | `readonly TabItem<T>[]` | 必填   |
| activeKey | 当前激活标签 `key`                           | `T`                        | 必填   |
| onChange  | 切换回调                                     | `(key: T) => void`         | 必填   |
| size      | 字号尺寸                                     | `'sm' \| 'md' \| 'lg'`     | `'sm'` |
| bold      | 使用对应字阶的强调字重                       | `boolean`                  | `false`|
| panelId   | 外部自定义面板时的 `aria-controls` 关联 ID   | `string`                   | —      |
