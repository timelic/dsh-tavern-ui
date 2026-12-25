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

## 表单与不可用状态

聚焦后按 ↓ 展开菜单，按 Esc 返回。重置表单会恢复非受控字段的初始值。

```tsx
import React from 'react'
import { Button, Select, SettingRow, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <form>
      <Stack gap={4}>
        <SettingRow title="候选项数量">
          <Select name="count" aria-label="候选项数量" defaultValue="4" options={['2', '4', '6']} />
        </SettingRow>
        <SettingRow title="后台模型" description="尚未配置可用模型">
          <Select
            aria-label="后台模型"
            placeholder="暂无可用模型"
            options={[{ id: 'old', label: '已停用', disabled: true }]}
          />
        </SettingRow>
        <Button type="reset" variant="outline">
          重置表单
        </Button>
      </Stack>
    </form>
  )
}
```

## 参数

- `options` 接受字符串数组或带有 `id`、`label` 和可选 `disabled` 的对象数组。每项的标识必须唯一。
- `value` 控制当前选项，`onChange` 直接返回新选项的字符串标识。
- 非受控用法可指定 `defaultValue`，省略时选中第一个可用项。
- `aria-label` 必填。设置 `disabled` 可禁用整个控件，设置 `name` 可随表单提交当前值。
- 没有可用项时自动禁用。没有选中项时使用 `placeholder`，默认显示“请选择”。禁用值不参与表单提交。
