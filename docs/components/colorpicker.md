---
title: ColorPicker 颜色选择
order: 14
group:
  title: 表单输入
  order: 2
---

# ColorPicker 颜色选择

用于角色台词强调色、外观主题色与 Mod 颜色变量配置。支持「自动」模式、色板点选、`#RRGGBB` 校验输入，并在支持原生 `EyeDropper` API 的桌面浏览器中自动提供屏幕取色按钮。

## 角色台词色配置

```tsx
import React from 'react'
import { ColorPicker, Section, SettingRow } from '@dsh-tavern/ui'

export default function Demo() {
  const [lineColor, setLineColor] = React.useState<string | null>(null)
  const [accent, setAccent] = React.useState<string | null>('#4d6bfe')

  return (
    <Section title="角色配色" variant="settings">
      <SettingRow title="林舟台词色" description="选「自动」时根据立绘主色派生">
        <ColorPicker
          label="林舟台词色"
          value={lineColor}
          autoColor="#14b8a6"
          onValueChange={setLineColor}
        />
      </SettingRow>
      <SettingRow title="强调色（固定色）">
        <ColorPicker
          label="强调色"
          allowAuto={false}
          value={accent}
          onValueChange={setAccent}
        />
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数          | 说明                               | 类型                             | 默认值               |
| ------------- | ---------------------------------- | -------------------------------- | -------------------- |
| label         | 无障碍名称                         | `string`                         | 必填                 |
| value         | 受控 `#RRGGBB` 色值，`null` 为自动 | `string \| null`                 | —                    |
| defaultValue  | 非受控初始色值                     | `string \| null`                 | `null`               |
| onValueChange | 色值变更回调                       | `(color: string \| null) => void`| —                    |
| swatches      | 预设色板                           | `string[]`                       | `DEFAULT_COLOR_SWATCHES` |
| allowAuto     | 是否提供「自动」选项               | `boolean`                        | `true`               |
| autoColor     | 自动态的预览色                     | `string`                         | `'#4d6bfe'`          |
| autoLabel     | 自动态文案                         | `string`                         | `'自动'`             |
| disabled      | 禁用状态                           | `boolean`                        | `false`              |
