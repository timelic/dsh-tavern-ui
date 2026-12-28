---
title: 五类标准页面原型
order: 3
group:
  title: 页面与模式
  order: 1
---

# 五类标准页面原型（Archetypes）

无论是酒馆内置工作台还是第三方插件页面，所有自有页面都可以归入以下 **5 种标准骨架**之一。先定原型、再填内容，能从源头消除页面间割裂感。

---

## 1. 资源列表页

适用于人物卡库、世界书库、人设管理、剧本库、正则库、预设库、Skill/Guide 库、记忆簿。

- **标准骨架**：
  `PanelPage` → `PanelHeader(含主操作或 ? 帮助)` → `Toolbar(SearchInput + ghost 图标)` → 可选 `Segmented` / `SelectionBar` → `<List>` 或 `<Card>` 列表 → `EmptyState`
- **设计要点**：
  - 首屏优先让用户看到真实条目，长说明收进 `PanelHeader.help`，筛选/批量等次级工具按需展开。
  - 「全部」视图下隐藏 0 条数据的空分组，避免空分组把真实条目顶出首屏。
  - 单焦点扫读用无分割线 `List`；包含多个独立按钮或展开区的条目用 `Card`。
- **参考示例**：[人物卡库](/examples/cards)

```tsx
import React from 'react'
import {
  Badge,
  Button,
  Checkbox,
  EmptyState,
  IconButton,
  Inline,
  List,
  ListItem,
  PanelHeader,
  SearchInput,
  Segmented,
  SelectionBar,
  Stack,
  Toolbar,
} from '@dsh-tavern/ui'

const RULES = [
  { id: 'r1', title: '去除多余引号', scope: 'global', desc: '输出后处理 · 正则替换' },
  { id: 'r2', title: '状态栏折行修复', scope: 'card', desc: '仅绑定当前人物卡' },
  { id: 'r3', title: '隐藏思维链标签', scope: 'global', desc: '流式渲染阶段过滤' },
]

export default function ResourceListArchetypeDemo() {
  const [query, setQuery] = React.useState('')
  const [scope, setScope] = React.useState('all')
  const [batch, setBatch] = React.useState(false)
  const [selected, setSelected] = React.useState<string[]>(['r1'])

  const visible = RULES.filter(
    (r) =>
      (scope === 'all' || r.scope === scope) &&
      (!query.trim() || r.title.includes(query.trim()) || r.desc.includes(query.trim())),
  )

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  return (
    <Stack gap={12}>
      <PanelHeader title="正则库" help="规则按顺序作用于对话输出，次级批量工具按需展开。">
        <Button variant="primary" size="sm">
          新建规则
        </Button>
      </PanelHeader>
      <Toolbar
        wrap={false}
        leading={
          <SearchInput
            label="搜索规则"
            placeholder="搜索规则名称…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        }
        trailing={
          <IconButton
            name="check"
            label="切换批量选择"
            aria-pressed={batch}
            onClick={() => setBatch((v) => !v)}
          />
        }
      />
      <Segmented
        value={scope}
        onChange={setScope}
        options={[
          { value: 'all', label: '全部' },
          { value: 'global', label: '全局' },
          { value: 'card', label: '人物卡' },
        ]}
      />
      {batch && (
        <SelectionBar
          count={selected.length}
          total={visible.length}
          onToggleAll={() =>
            setSelected(selected.length === visible.length ? [] : visible.map((r) => r.id))
          }
          onClear={() => {
            setSelected([])
            setBatch(false)
          }}
        >
          <Button size="sm">导出</Button>
          <Button size="sm" variant="ghost" danger>
            删除
          </Button>
        </SelectionBar>
      )}
      {visible.length ? (
        <List>
          {visible.map((item) => (
            <Inline key={item.id} gap={8} align="center" wrap={false}>
              {batch && (
                <Checkbox
                  label={item.title}
                  checked={selected.includes(item.id)}
                  onCheckedChange={() => toggle(item.id)}
                />
              )}
              <ListItem
                title={item.title}
                description={item.desc}
                trailing={<Badge>{item.scope === 'global' ? '全局' : '人物卡'}</Badge>}
              />
            </Inline>
          ))}
        </List>
      ) : (
        <EmptyState
          title="没有匹配的规则"
          description="尝试清空关键词或切换来源筛选。"
          action={
            <Button
              size="sm"
              onClick={() => {
                setQuery('')
                setScope('all')
              }}
            >
              重置筛选
            </Button>
          }
        />
      )}
    </Stack>
  )
}
```

---

## 2. 对象详情 / 编辑页

适用于人物卡详情、世界书详情、条目编辑、预设/正则编辑器。

- **标准骨架**：
  `PanelPage` → `SubpageHeader(单返回头 + 最多 2 个操作，其余进 ⋯ Dropdown)` → 顶部摘要与唯一主动作 → 扁平折叠 `Section(plain / settings)` → 显式保存页底部固定 `ActionDock`
- **设计要点**：
  - **严禁双返回头**（如顶部已有 `← 返回预设`，下方又套一层 `← 标题`）。
  - 子页头操作超过 2 个（如导出、复制、重命名、删除）时，一律收进右上角 `⋯` [`Dropdown`](/components/dropdown)。
  - 折叠分组使用 `keepMounted`，确保折叠或切换分组不丢失未提交草稿。
  - 复杂长表单（≥3 字段）放进独立编辑子页或抽屉/弹窗，不硬塞进列表卡片中导致底部裁切。
- **参考示例**：[世界书详情](/examples/book) · [舞台素材与 CG](/examples/assets)

---

## 3. 配置设置页

适用于全局设置、本局设置、插件设置、模型服务与路由。

- **标准骨架**：
  `PanelPage` → `PanelHeader(可选模板 Dropdown)` → 多个平级 `Section(variant="settings")` → 同类聚合的 `SettingRow`
- **设计要点**：
  - 同一分组内把开关行聚在一起、下拉/输入行聚在一起，减少视觉跳变。
  - 开关一律用 `Switch`；枚举配置（无论 2 项还是多项）一律用水平 `SettingRow + Select`；长输入或多控件显式 `layout="vertical"` 满宽。
  - 扁平拆分为多个平级 `Section`，不在分组里套子分组。
- **参考示例**：[本局设置](/examples/session)

---

## 4. 任务 / 向导页

适用于导出与导入、酒馆插件安装、迁移向导。

- **标准骨架**：
  `PanelPage` → `PanelHeader(次级入口如「上传 ZIP」)` → 顶部 `Segmented(fullWidth)` 切模式 → 主操作区（`ActionInput` 或勾选清单） → 底部 `ActionDock`（状态摘要 + 唯一 `primary` 提交）
- **设计要点**：
  - 勾选清单统一用 `Checkbox`（含顶部 `SelectionBar` 统计与全选），不与 `Switch` 混用。
  - 输入地址并安装等「输入 + 提交」场景统一用 [`ActionInput`](/components/actioninput)，不与次级上传按钮挤在同一行。

```tsx
import React from 'react'
import { ActionInput, Button, Card, Checkbox, Inline, PanelHeader, Segmented, Stack, Text } from '@dsh-tavern/ui'

export default function TaskWizardArchetypeDemo() {
  const [mode, setMode] = React.useState('export')
  const [picks, setPicks] = React.useState({ cards: true, worldbooks: true, presets: false })
  const [status, setStatus] = React.useState('')

  const count = Object.values(picks).filter(Boolean).length

  return (
    <Stack gap={12}>
      <PanelHeader title="导出与导入">
        <Button size="sm" onClick={() => setStatus('已打开本地 ZIP 选择器')}>
          上传 ZIP
        </Button>
      </PanelHeader>
      <Segmented
        fullWidth
        value={mode}
        onChange={setMode}
        options={[
          { value: 'export', label: '打包导出' },
          { value: 'import', label: '远程导入' },
        ]}
      />
      {mode === 'export' ? (
        <Card padding="md">
          <Stack gap={10}>
            <Checkbox
              label="人物卡与立绘素材"
              checked={picks.cards}
              onCheckedChange={(v) => setPicks((p) => ({ ...p, cards: v }))}
            />
            <Checkbox
              label="世界书与正则规则"
              checked={picks.worldbooks}
              onCheckedChange={(v) => setPicks((p) => ({ ...p, worldbooks: v }))}
            />
            <Checkbox
              label="全局预设配置"
              checked={picks.presets}
              onCheckedChange={(v) => setPicks((p) => ({ ...p, presets: v }))}
            />
            <Inline justify="between" align="center">
              <Text variant="caption" tone="secondary">
                已勾选 {count} 项资源
              </Text>
              <Button
                variant="primary"
                disabled={count === 0}
                onClick={() => setStatus(`已生成包含 ${count} 项资源的导出包`)}
              >
                生成导出包
              </Button>
            </Inline>
          </Stack>
        </Card>
      ) : (
        <ActionInput
          placeholder="粘贴资源包 URL…"
          actionLabel="拉取并导入"
          clearOnAction
          onAction={(url) => setStatus(`正在导入：${url}`)}
        />
      )}
      {status && (
        <Text variant="caption" tone="secondary" role="status">
          {status}
        </Text>
      )}
    </Stack>
  )
}
```

---

## 5. 交互工作台

适用于侧边导演、命运之骰、剧情罗盘、叙事阻尼器、游玩对话与精修。

- **标准骨架**：
  核心业务演出区保留专用表现；顶栏（`PanelHeader` / `Tabs`）、设置抽屉（`Sheet` + `Section(settings)`）、搜索筛选（`Toolbar`）与底部操作区严格遵守全站统一规范。
- **设计要点**：
  - 底部操作区最多保留 **2 层视觉层级**，次级工具收进菜单或折叠区，不混排 3 种以上按钮风格。
  - 演出区专用样式收敛在独立作用域内，不污染共享控件与浮层。
- **参考示例**：[游玩对话与精修](/examples/dialogue)

---

## 交付前：从玩家视角走一遍

在页面开发或重构完成后，按以下 4 个真实路径做一遍验收：

| 操作路径 | 验收要点 |
| --- | --- |
| **打开列表，搜索并清除** | 首屏能看到真实内容；「无数据」和「无匹配」各有明确的下一步，清除筛选后可立即继续操作。 |
| **编辑、折叠、返回、重开** | 折叠不丢草稿；保存成功后重开显示真实保存值；保存失败时明确说明哪些改动未保存并提供重试。 |
| **打开弹窗里的菜单** | 键盘方向键与触摸均可选中；按 `Esc` 先关闭最上层菜单再关闭弹窗，关闭后焦点回到触发元素。 |
| **切到窄栏（340–390px）与手机** | 长标题、长路径无横向溢出；设置行不出现控件折行悬空；暗色模式对比度清晰；软键盘弹出时主操作仍可触达。 |
