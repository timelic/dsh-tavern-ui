---
title: Section 分组
order: 5
group:
  title: 布局与分组
  order: 4
---

# Section 分组

参照 DSH 设置分组与卡片规范：顶部为 13px 次级分组标题、可选说明与右侧操作区（`action`），下方容器自动绘制 0.5px 细分割线。放在弹窗内避免双重卡片嵌套时可切换 `variant="plain"`。

## 设置分组与右侧操作

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [enabled, toggle] = React.useState(true)
  return (
    <UI.Section
      title="玩法"
      description="只影响当前对话"
      action={
        <UI.Button variant="ghost" size="sm" onClick={() => toggle(true)}>
          恢复默认
        </UI.Button>
      }
    >
      <UI.SettingRow title="自动生成候选项">
        <UI.Switch label="自动生成候选项" checked={enabled} onChange={toggle} />
      </UI.SettingRow>
      <UI.SettingRow title="候选项数量" disabled={!enabled}>
        <UI.Select aria-label="候选项数量" options={['2 项', '4 项', '6 项']} disabled={!enabled} />
      </UI.SettingRow>
    </UI.Section>
  )
}
```

## 列表分组

当直接放置 [ListItem](/components/listitem) 时，卡片内边距自动收窄为 4px，使列表项悬停与选中态贴合圆角边缘。

```tsx
import React from 'react'
import { Badge, ListItem, Section } from '@dsh-tavern/ui'

export default function Demo() {
  const [active, setActive] = React.useState('灯塔')
  return (
    <Section title="常驻条目 · 2">
      {[
        { title: '灯塔', desc: '防波堤上的灯塔每晚十点熄灭。' },
        { title: '夜航班次', desc: '夜航客轮只在周五开往北岸。' },
      ].map((item) => (
        <ListItem
          key={item.title}
          title={item.title}
          description={item.desc}
          selected={active === item.title}
          onClick={() => setActive(item.title)}
        >
          <Badge tone="accent">常驻</Badge>
        </ListItem>
      ))}
    </Section>
  )
}
```

## 无外框平铺（plain）与 DSH 设置卡片（settings）

- `variant="settings"` 严格采用 DSH 官方设置卡片规范（`--dsw-radius-xl` 20px 圆角、`0.5px` `--dsw-alias-settings-card-stroke` 描边、`--dsw-alias-settings-card-fill` 底色、无投影），适合独立设置页。
- `variant="plain"` 在 `Dialog` 或已有外层卡片内部使用，避免双重圆角嵌套。

```tsx
import React from 'react'
import { Section, SettingRow, Stack, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [audio, setAudio] = React.useState(false)
  const [ambient, setAmbient] = React.useState(true)
  return (
    <Stack gap={20}>
      <Section title="DSH 设置卡片材质（settings）" variant="settings">
        <SettingRow title="角色语音" description="无阴影，采用 R20 圆角与 0.5px 发丝描边">
          <Switch label="角色语音" checked={audio} onChange={setAudio} />
        </SettingRow>
      </Section>
      <Section title="弹窗内平铺分组（plain）" variant="plain">
        <SettingRow title="环境海浪声">
          <Switch label="环境海浪声" checked={ambient} onChange={setAmbient} />
        </SettingRow>
      </Section>
    </Stack>
  )
}
```

## 可折叠分组与徽标

传入 `collapsible` 与 `defaultOpen={false}` 可将次要设置分组默认折叠，`badge` 展示计数或状态摘要，右侧 `action` 仍独立可点。

```tsx
import React from 'react'
import { Badge, Dropdown, Section, SettingRow, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [tools, setTools] = React.useState(['世界书检索', '长期记忆'])
  const all = ['世界书检索', '长期记忆', '骰子判定']
  return (
    <Section
      title="前台工具"
      badge={<Badge tone="neutral">{tools.length} / {all.length}</Badge>}
      variant="settings"
      collapsible
      defaultOpen={false}
      action={
        <Dropdown
          label="工具批量操作"
          iconOnly
          variant="ghost"
          size="sm"
          align="end"
          items={[
            { id: 'all', label: '全部开启' },
            { id: 'none', label: '全部关闭' },
          ]}
          onSelect={(id) => setTools(id === 'all' ? all : [])}
        />
      }
    >
      {all.map((name) => (
        <SettingRow key={name} title={name}>
          <Switch
            label={name}
            checked={tools.includes(name)}
            onChange={(on) =>
              setTools((prev) => (on ? [...new Set([...prev, name])] : prev.filter((x) => x !== name)))
            }
          />
        </SettingRow>
      ))}
    </Section>
  )
}
```

## API

| 参数          | 说明                                                                                | 类型                              | 默认值   |
| ------------- | ----------------------------------------------------------------------------------- | --------------------------------- | -------- |
| title         | 分组标题                                                                            | `string`                          | 必填     |
| description   | 标题下方的辅助说明                                                                  | `ReactNode`                       | —        |
| badge         | 标题右侧的计数或状态徽标                                                            | `ReactNode`                       | —        |
| action        | 标题行右侧快捷操作（如「新增」「重置」「`⋯`」）                                     | `ReactNode`                       | —        |
| variant       | `'card'` 投影面板卡片；`'settings'` DSH 官方无阴影设置卡片（R20）；`'plain'` 纯细线 | `'card' \| 'settings' \| 'plain'` | `'card'` |
| collapsible   | 是否允许点击标题折叠/展开分组内容                                                   | `boolean`                         | `false`  |
| defaultOpen   | 非受控模式下的初始展开状态                                                          | `boolean`                         | `true`   |
| open          | 受控展开状态                                                                        | `boolean`                         | —        |
| onOpenChange  | 折叠/展开状态变更回调                                                               | `(open: boolean) => void`         | —        |
| children      | 分组内容                                                                            | `ReactNode`                       | —        |
| className     | 外层 `<section>` 类名                                                               | `string`                          | —        |
