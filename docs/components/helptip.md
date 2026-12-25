---
title: HelpTip 说明气泡
order: 8
group:
  title: 菜单与浮层
  order: 3
---

# HelpTip 说明气泡

标题旁的 `?` 说明入口，用于替代设置项下冗长的灰色解释段落：桌面端悬停即可预览，点击或触屏轻触会**固定展开**（`pinned`）以便移动端阅读，支持 `interactive` 交互内容与无障碍 `aria-describedby`。`Section` 与 `SettingRow` 均已内置 `help` 属性可直接调用。

## 设置项中的 `?` 说明

```tsx
import React from 'react'
import { HelpTip, Inline, Section, SettingRow, Switch, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [damper, setDamper] = React.useState(true)

  return (
    <Section
      title="叙事稳定器"
      variant="settings"
      help="用于抑制长对话中的节奏漂移，不会改写玩家手动编辑过的楼层。"
    >
      <SettingRow
        title="开启剧情阻尼"
        help="每 6 轮在后台温和校准人物性格与场景连续性。"
      >
        <Switch label="开启剧情阻尼" checked={damper} onChange={setDamper} />
      </SettingRow>
      <SettingRow title="独立使用（支持交互内容）">
        <Inline gap={6}>
          <Text variant="secondary">点击图标固定气泡</Text>
          <HelpTip
            title="关于后台精修"
            interactive
            label="关于后台精修说明"
          >
            精修只读取当前分支的最近上下文，不会写入原人物卡文件。
          </HelpTip>
        </Inline>
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数        | 说明                                 | 类型                         | 默认值      |
| ----------- | ------------------------------------ | ---------------------------- | ----------- |
| children    | 气泡说明内容                         | `ReactNode`                  | 必填        |
| title       | 可选气泡标题                         | `string`                     | —           |
| label       | `?` 按钮无障碍名称                   | `string`                     | `'查看说明'`|
| interactive | 是否允许指针移入气泡内点击链接/按钮  | `boolean`                    | `false`     |
| side        | 首选展开方向                         | `'top' \| 'bottom'`          | `'top'`     |
| align       | 水平对齐方式                         | `'start' \| 'center' \| 'end'` | `'center'`|
