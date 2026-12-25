---
title: ChipInput 标签输入
order: 12
group:
  title: 表单输入
  order: 2
---

# ChipInput 标签输入

面向酒馆人物卡标签与世界书触发词的多值输入控件：支持逗号 / 顿号 / 回车分词、`Backspace` 删除末项、候选词浮层补全与「新建」选项，以及校验错误提示。

## 世界书触发词与候选补全

```tsx
import React from 'react'
import { ChipInput, Stack, Text } from '@dsh-tavern/ui'

const POOL = ['渡口', '灯塔', '雾钟', '防波堤', '夜航船', '旧信件', '潮汐表']

export default function Demo() {
  const [keywords, setKeywords] = React.useState(['渡口', '灯塔'])
  const [picked, setPicked] = React.useState('')

  return (
    <Stack gap={12}>
      <ChipInput
        label="触发关键词"
        value={keywords}
        suggestions={POOL}
        placeholder="输入触发词，回车或逗号确认…"
        onValueChange={setKeywords}
        onChipClick={(word) => setPicked(word)}
        validate={(next) => (next.length > 6 ? '单条世界书建议不超过 6 个触发词' : undefined)}
      />
      <Text variant="caption" tone="tertiary">
        当前共 {keywords.length} 个词{picked ? ` · 最近点击了「${picked}」` : ''}
      </Text>
    </Stack>
  )
}
```

## API

| 参数             | 说明                                 | 类型                                        | 默认值 |
| ---------------- | ------------------------------------ | ------------------------------------------- | ------ |
| label            | 无障碍名称                           | `string`                                    | 必填   |
| value            | 受控标签数组                         | `string[]`                                  | —      |
| defaultValue     | 非受控初始数组                       | `string[]`                                  | `[]`   |
| onValueChange    | 标签变化回调                         | `(next: string[]) => void`                  | —      |
| suggestions      | 候选联想词列表                       | `string[]`                                  | —      |
| allowCreate      | 是否允许创建候选列表之外的新标签     | `boolean`                                   | `true` |
| split            | 自定义分词函数                       | `(raw: string) => string[]`                 | 逗号/顿号/换行 |
| validate         | 校验函数，返回报错文案时阻止本次添加 | `(next: string[]) => string \| undefined`   | —      |
| onChipClick      | 点击单个标签的回调                   | `(item: string, index: number) => void`     | —      |
| renderChipPrefix | 标签文字前的小标记                   | `(item: string, index: number) => ReactNode`| —      |
| maxItems         | 最大标签数量                         | `number`                                    | —      |
| disabled         | 禁用状态                             | `boolean`                                   | `false`|
