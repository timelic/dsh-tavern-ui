---
title: Slider 滑块
order: 10
group:
  title: 表单输入
  order: 2
---

# Slider 滑块

借鉴 Base UI `Slider` 原语交互与酒馆音量/采样参数实践：支持指针拖拽、键盘步进（`Arrow` / `PageUp` / `PageDown` / `Home` / `End`）、双击恢复默认值，以及 `onValueChange`（拖动实时预览）与 `onValueCommitted`（松手或按键提交）分离。

## 音量与采样参数

```tsx
import React from 'react'
import { Section, SettingRow, Slider, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [volume, setVolume] = React.useState(70)
  const [committed, setCommitted] = React.useState(70)
  const [temp, setTemp] = React.useState(1.1)

  return (
    <Section title="音频与生成参数" variant="settings">
      <SettingRow
        title="背景音乐音量"
        description={`已保存值：${committed}%（双击轨道可恢复 70%）`}
      >
        <div style={{ width: 200 }}>
          <Slider
            label="背景音乐音量"
            min={0}
            max={100}
            step={5}
            value={volume}
            resetValue={70}
            showValue
            formatValue={(v) => `${v}%`}
            onValueChange={setVolume}
            onValueCommitted={setCommitted}
          />
        </div>
      </SettingRow>
      <SettingRow title="Temperature" description="越高越具发散性，默认 1.0">
        <div style={{ width: 200 }}>
          <Slider
            label="Temperature"
            size="sm"
            min={0}
            max={2}
            step={0.1}
            value={temp}
            resetValue={1}
            showValue
            formatValue={(v) => v.toFixed(1)}
            onValueChange={setTemp}
          />
        </div>
      </SettingRow>
      <SettingRow title="禁用状态">
        <div style={{ width: 200 }}>
          <Slider label="禁用滑块" defaultValue={40} disabled showValue />
        </div>
      </SettingRow>
    </Section>
  )
}
```

## API

| 参数             | 说明                                 | 类型                               | 默认值  |
| ---------------- | ------------------------------------ | ---------------------------------- | ------- |
| label            | 滑块无障碍名称                       | `string`                           | 必填    |
| value            | 受控数值                             | `number`                           | —       |
| defaultValue     | 非受控初始值                         | `number`                           | `min`   |
| min / max / step | 范围与步长                           | `number`                           | `0/100/1` |
| resetValue       | 双击轨道时恢复的默认值               | `number`                           | —       |
| onValueChange    | 拖动或按键过程中实时触发             | `(value: number) => void`          | —       |
| onValueCommitted | 拖拽释放或键盘步进完成时触发一次     | `(value: number) => void`          | —       |
| formatValue      | 格式化数值（用于读数与 `aria-valuetext`） | `(value: number) => string`   | —       |
| showValue        | 是否在右侧显示读数，或传入自定义渲染 | `boolean \| (v: number) => ReactNode` | `false` |
| size             | 尺寸                                 | `'sm' \| 'md'`                     | `'md'`  |
| disabled         | 禁用状态                             | `boolean`                          | `false` |
