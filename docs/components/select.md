---
title: Select 下拉选择
order: 4
group:
  title: 表单输入
  order: 2
---

# Select 下拉选择

设置项从多个选项中选一个。点击当前值展开菜单，选择后自动收起。执行操作请使用 [Menu 下拉菜单](/components/menu)。

```tsx
import React from 'react'
import { Select, SettingRow } from '@dsh-tavern/ui'

export default function Demo() {
  const [level, setLevel] = React.useState('auto')
  return (
    <SettingRow title="推理强度">
      <Select
        aria-label="推理强度"
        value={level}
        onChange={setLevel}
        options={[
          { id: 'auto', label: '模型默认' },
          { id: 'high', label: '高' },
          { id: 'low', label: '低' },
        ]}
      />
    </SettingRow>
  )
}
```

## 参数

- `options` 接受字符串数组或带有 `id`、`label` 和可选 `disabled` 的对象数组。每项的标识必须唯一。
- `value` 控制当前选项，`onChange` 直接返回新选项的字符串标识。
- 非受控用法可指定 `defaultValue`，省略时选中第一个可用项。
- `aria-label` 必填。设置 `disabled` 可禁用整个控件，设置 `name` 可随表单提交当前值。
