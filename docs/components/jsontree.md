---
title: JsonTree JSON 树
order: 15
group:
  title: 信息展示
  order: 5
---

# JsonTree JSON 树

从子入口 `@dsh-tavern/ui/blocks` 导入，直接共享 DSH 原生 `JsonTree`：只读折叠式 JSON 检视树，支持按节点复制值、路径与格式化/紧凑 JSON，适合查看本局请求上下文（`request-context`）、角色卡元数据与预设原始配置。

## 请求上下文检视

```tsx
import React from 'react'
import { JsonTree } from '@dsh-tavern/ui/blocks'

const labels = {
  copyValue: '复制值',
  copyJson: '复制 JSON',
  copyPath: '复制路径',
  copyPrettyJson: '复制格式化 JSON',
  copyCompactJson: '复制紧凑 JSON',
  copied: '已复制',
  copyFailed: '复制失败',
  collapseNode: '收起节点',
  expandNode: '展开节点',
  copyButtonTitle: (action: string) => action,
}

export default function Demo() {
  return (
    <JsonTree
      label="本局请求上下文快照"
      expandTopLevel
      copyable
      labels={labels}
      data={{
        preset: '叙事预设',
        model: 'deepseek-reasoner',
        worldbooks: ['渡口手记', '夜航班次'],
        tokens: { context: 6420, reserve: 1200 },
      }}
    />
  )
}
```

## API

| 参数                 | 说明                         | 类型              | 默认值  |
| -------------------- | ---------------------------- | ----------------- | ------- |
| data                 | 解析后的 JSON 对象或数组     | `object \| unknown[]` | 必填 |
| label                | 无障碍名称                   | `string`          | 必填    |
| labels               | 本地化复制与折叠文案         | `JsonTreeLabels`  | 必填    |
| expandTopLevel       | 默认展开顶层对象/数组        | `boolean`         | `false` |
| copyable             | 是否显示节点复制菜单         | `boolean`         | `false` |
| collapsedStringLines | 长字符串折叠前的最大行数     | `number`          | `3`     |
