---
title: DatePicker 日期时间
order: 10
group:
  title: 表单输入
  order: 2
---

# DatePicker 日期时间

直接共享 SeekBuddy DSH 扩展日期与时间组件族：`DateField`、`DateRangeField`、`TimeField` 以及底层面板 `Calendar`、`DatePicker`、`DateRangePicker`、`TimePicker`。全套采用 DSH 0.5px 边框与磨砂浮层，支持完整 WAI-ARIA 键盘导航，适合存档日期筛选与定时任务触发时间配置。

## 日期与时间输入框触发器

```tsx
import React from 'react'
import { DateField, Inline, Stack, Text, TimeField, type IsoDate, type IsoTime } from '@dsh-tavern/ui'

const calendarLabels = {
  previousMonth: '上个月',
  nextMonth: '下个月',
  previousYear: '上一年',
  nextYear: '下一年',
  dayLabel: (date: IsoDate) => date,
}

export default function Demo() {
  const [date, setDate] = React.useState<IsoDate | null>('2026-12-25')
  const [time, setTime] = React.useState<IsoTime | null>('21:30')

  return (
    <Stack gap={12}>
      <Inline gap={10}>
        <DateField
          value={date}
          onChange={setDate}
          locale="zh-CN"
          placeholder="选择日期"
          labels={{ ...calendarLabels, today: '今天', empty: '未选择日期', open: '选择存档日期' }}
        />
        <TimeField
          value={time}
          onChange={setTime}
          minuteStep={15}
          placeholder="选择时间"
          labels={{ hours: '时', minutes: '分', open: '选择提醒时间' }}
        />
      </Inline>
      <Text variant="caption" tone="tertiary" tabular>
        已选时间：{date ?? '—'} {time ?? '—'}
      </Text>
    </Stack>
  )
}
```

## 日期区间选择（DateRangeField）

```tsx
import React from 'react'
import { DateRangeField, Stack, Text, type DateRange, type IsoDate } from '@dsh-tavern/ui'

const rangeLabels = {
  previousMonth: '上个月',
  nextMonth: '下个月',
  previousYear: '上一年',
  nextYear: '下一年',
  dayLabel: (date: IsoDate) => date,
  presets: '快捷区间',
  cancel: '取消',
  apply: '应用',
  pickEnd: '请选择结束日期',
  open: '选择日期范围',
}

export default function Demo() {
  const [range, setRange] = React.useState<DateRange | null>({ start: '2026-12-18', end: '2026-12-25' })

  return (
    <Stack gap={10}>
      <DateRangeField
        value={range}
        onChange={setRange}
        locale="zh-CN"
        placeholder="筛选存档时间范围"
        presets={[
          { key: '7d', label: '近 7 天', range: { start: '2026-12-18', end: '2026-12-25' } },
          { key: '30d', label: '本月', range: { start: '2026-12-01', end: '2026-12-31' } },
        ]}
        labels={rangeLabels}
      />
      <Text variant="caption" tone="tertiary" tabular>
        当前范围：{range ? `${range.start} 至 ${range.end}` : '不限'}
      </Text>
    </Stack>
  )
}
```

## API

| 组件            | 说明                                                | 核心 Props                                                  |
| --------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| `DateField`     | 输入框形态的单日选择器（点击展开 `DatePicker`）     | `value`、`onChange`、`min`、`max`、`locale`、`labels`       |
| `DateRangeField`| 输入框形态的区间选择器（支持快捷预设与取消/应用）   | `value`、`onChange`、`presets`、`numberOfMonths`、`labels`  |
| `TimeField`     | 输入框形态的双列 24 小时制时间选择器                | `value`、`onChange`、`minuteStep`、`min`、`max`、`labels`   |
| `Calendar`      | 独立嵌入式月历网格（`mode="single" \| "range"`）    | `mode`、`value`、`onChange`、`weekStart`、`isDateDisabled`  |
