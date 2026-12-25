---
title: PanelHeader 面板标题
order: 4
group:
  title: 信息展示
  order: 5
---

# PanelHeader 面板标题

参照 DSH 页面与抽屉标题规范（`20px/28px` 中等字重主标题 + `13px/20px` `label-tertiary` 副标题）。支持标题旁 `badge`、前置返回按钮或图标 `leading`、底部 0.5px `divider` 与右侧操作区。

## 标题与操作按钮

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [editing, set] = React.useState(false)
  return (
    <UI.Stack>
      <UI.PanelHeader title="本局设置" description="仅在夜航来信中生效">
        <UI.Button size="sm" variant="outline" onClick={() => set(!editing)} aria-expanded={editing}>
          {editing ? '收起' : '展开'}
        </UI.Button>
      </UI.PanelHeader>
      {editing && (
        <UI.SettingRow title="本局预设">
          <UI.Select aria-label="本局预设" options={['默认', '叙事', '冒险']} />
        </UI.SettingRow>
      )}
    </UI.Stack>
  )
}
```

## 徽标、分割线与操作菜单

```tsx
import React from 'react'
import { Badge, Dropdown, PanelHeader, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [globalOn, setGlobalOn] = React.useState(true)
  return (
    <PanelHeader
      title="渡口手记"
      badge={<Badge tone="accent">5 条目</Badge>}
      description="世界书库 · 绑定到「林舟 · 夜航来信」"
      divider
    >
      <Switch label="全局生效" checked={globalOn} onChange={setGlobalOn} />
      <Dropdown
        label="更多"
        size="sm"
        align="end"
        items={[
          { id: 'export', label: '导出世界书' },
          { id: 'reset', label: '恢复默认', danger: true },
        ]}
      />
    </PanelHeader>
  )
}
```

## API

| 参数        | 说明                       | 类型        | 默认值  |
| ----------- | -------------------------- | ----------- | ------- |
| title       | 面板主标题（`<h2>`）       | `string`    | 必填    |
| description | 标题下方副标题说明         | `ReactNode` | —       |
| badge       | 紧跟标题后的徽标或计数     | `ReactNode` | —       |
| leading     | 标题左侧的前置图标或返回钮 | `ReactNode` | —       |
| divider     | 是否在底部绘制 0.5px 细线  | `boolean`   | `false` |
| children    | 右侧操作区                 | `ReactNode` | —       |
