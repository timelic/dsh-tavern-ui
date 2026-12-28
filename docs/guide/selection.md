---
title: 容器与控件选型
order: 2
group:
  title: 设计总览
  order: 0
---

# 容器与控件选型

为了避免不同页面对同一种交互发明不同写法，全站按**信息复杂度**决定容器、按**交互语义**决定唯一标准控件。

## 1. 容器选型：列表行 vs 卡片 vs 设置分组

| 场景类型 | 标准组件 | 视觉表现 | 典型页面 |
| --- | --- | --- | --- |
| **可扫读条目列表**（单焦点、点开详情或单个开关/状态切换） | `List` + `ListRow` + [`ListItem`](/components/listitem) | **无行间分割线**，`gap: 2px`，悬停出现 `8px` 柔和圆角高亮 | 人设管理、世界书库、剧本库、正则库条目 |
| **多操作复合块**（条目内含 2 个及以上独立按钮、内嵌下拉或展开区） | [`Card`](/components/card) | `12px` 圆角、细边框、`12×14px` 内边距；**绝不卡片套卡片** | 预设中心、Guide 库、Skill 库、已装插件卡片 |
| **键值配置表单**（标题在左、控件在右） | [`Section`](/components/section)`(variant="settings")` + [`SettingRow`](/components/settingrow) | 纯白底 + 极细淡灰边框 + `14px` 圆角大卡片；仅在此类分组内使用 `44px` 行与极淡分割线 | 全局设置、本局设置、模组/插件配置 |

> **判断口诀**：点一下进详情或切一个状态用 `List`；块里有多个动作或展开内容用 `Card`；「配置项名称 + 配置值控件」一律用 `Section(variant="settings") + SettingRow`。

```tsx
import React from 'react'
import { Badge, Button, Card, Inline, List, ListItem, Section, SettingRow, Stack, Switch, Tabs, Text } from '@dsh-tavern/ui'

export default function ContainerComparisonDemo() {
  const [tab, setTab] = React.useState('list')
  const [active, setActive] = React.useState('persona-1')
  const [enabled, setEnabled] = React.useState(true)

  return (
    <Stack gap={12}>
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { id: 'list', label: 'List 扫读列表' },
          { id: 'card', label: 'Card 复合块' },
          { id: 'settings', label: 'Section 设置分组' },
        ]}
      />
      {tab === 'list' && (
        <List>
          <ListItem
            title="林舟 · 渡口守灯人"
            description="单焦点条目，无行间分割线，悬停柔和圆角高亮"
            selected={active === 'persona-1'}
            onClick={() => setActive('persona-1')}
            trailing={<Badge tone="success">当前</Badge>}
          />
          <ListItem
            title="沈砚 · 港务书记"
            description="点击即可切换或进入详情"
            selected={active === 'persona-2'}
            onClick={() => setActive('persona-2')}
          />
        </List>
      )}
      {tab === 'card' && (
        <Card padding="md">
          <Stack gap={10}>
            <Inline justify="between" align="center">
              <Text weight="semibold">叙事阻尼器</Text>
              <Badge tone="success">已启用</Badge>
            </Inline>
            <Text variant="caption" tone="secondary">
              条目内含多个独立按钮或状态摘要时，使用 Card 承载，严禁卡片套卡片。
            </Text>
            <Inline justify="end" gap={8}>
              <Button size="sm" variant="ghost" danger>
                卸载
              </Button>
              <Button size="sm">停用</Button>
              <Button size="sm" variant="soft">
                配置
              </Button>
            </Inline>
          </Stack>
        </Card>
      )}
      {tab === 'settings' && (
        <Section title="对话开关" variant="settings">
          <SettingRow title="自动注入世界书" description="按关键词实时匹配条目">
            <Switch label="自动注入世界书" checked={enabled} onCheckedChange={setEnabled} />
          </SettingRow>
          <SettingRow title="单行配置规范" description="仅在 settings 分组内使用极淡行间分割线">
            <Badge>已对齐</Badge>
          </SettingRow>
        </Section>
      )}
    </Stack>
  )
}
```

---

## 2. 控件语义选型决策树

同一交互语义全站只使用唯一对应的标准组件，不混用：

| 场景语义 | 唯一标准组件 | 避免混用 |
| --- | --- | --- |
| **即时生效的功能开关**（启用/禁用、开/关状态） | [`Switch`](/components/switch) | 不要用 `Checkbox` 替代开关 |
| **多选勾选 / 随表单提交的布尔项**（批量勾选、导出清单、同意项） | [`Checkbox`](/components/checkbox) | 不要用 `Switch` 做批量多选 |
| **2–4 个高频、同级、立即可见的视图/筛选切换**（来源筛选、导出/导入切页） | [`Segmented`](/components/segmentedcontrol)（默认包裹内容，需均分传 `fullWidth`）或 [`Tabs`](/components/tabs)（整页内容切换） | 不要用一排散装按钮模拟单选；**不要在 `SettingRow` 内用 `Segmented` 占整行选配置** |
| **设置分组内的枚举配置值选择**（无论 2 项还是多项，如判定模式、更新渠道） | 水平 `SettingRow` + [`Select`](/components/select)（默认 `filled` 浅灰填充；长列表需搜索用 [`Combobox`](/components/combobox)） | 不要用 `Dropdown` 承载选中值；不要用 `Segmented` 替代下拉项 |
| **点击展开一组动作命令**（如 `模板 ▾`、`更多 ⋯`、导入方式菜单） | [`Dropdown`](/components/dropdown) / [`Menu`](/components/menu) | 不要把命令动作塞进 `Select` |
| **浮层内包含多控件交互**（如标签筛选面板、自定义表单） | [`Popover`](/components/popover) | 不要强行塞进 `Menu` 破坏键盘导航 |
| **常驻输入框 + 单一主动作**（输入 URL 安装、输入 ID 添加） | [`ActionInput`](/components/actioninput) | 不要各页面手搓 `Stack`/`Inline` 拼接 |
| **批量选择状态栏**（已选 N 项 + 批量动作 + 退出） | [`SelectionBar`](/components/selectionbar) | 不要各工作台自写不同样式的批量条 |
| **说明提示 vs 警告错误 vs 瞬时反馈** | 常规解释用 [`HelpTip`](/components/helptip)（`?`）或一行弱化 `Text(variant="caption" tone="secondary")`；**警告/错误/风险**用 [`Alert`](/components/alert)；瞬时结果用 [`Toast`](/components/toast) | 不要用 `Alert` 堆砌普通功能介绍或操作说明 |
| **只读状态标记** | [`Badge`](/components/badge)（配合文字表达状态，不单靠颜色区分） | 不要用不可点击的 `Button` 充当标签 |
| **删除与二次确认** | 常规确认用 [`ConfirmDialog`](/components/confirmdialog) / [`Dialog`](/components/dialog)，破坏性主动作使用 `primary + danger` | 不要直接执行不可逆删除或手写简易弹窗 |

---

## 3. 表单、设置行与行内组合排版

### `SettingRow` 单行 vs 垂直满宽

在 `Section variant="settings"` 中，**严禁控件在窄栏（340–390px）下被动折行、悬空在左下角**：

- **水平单行（`layout="horizontal"`，默认）**：用于 `Switch`、`Select`、跳转行（`chevron`）、短 `NumberInput` 以及**极短单行文本输入**（如 4–6 字玩家称呼，配合紧凑宽度右对齐，永不折行）。
- **垂直满宽（`layout="vertical"`）**：用于长文本 `Input`、`Textarea`、或多控件组合（如双模型路由选择）。标签在上，控件统一 `100%` 满宽对齐。
- **同类聚合**：同一设置分组内尽量把开关行聚在一起、下拉/输入行聚在一起，减少左右与上下视觉跳变。

```tsx
import React from 'react'
import { ActionInput, Input, Section, Select, SettingRow, Stack, Switch, Text, Textarea } from '@dsh-tavern/ui'

export default function FormLayoutDemo() {
  const [enabled, setEnabled] = React.useState(true)
  const [effort, setEffort] = React.useState('medium')
  const [nickname, setNickname] = React.useState('阿舟')
  const [note, setNote] = React.useState('保持克制的叙事节奏，避免替玩家做决定。')
  const [plugins, setPlugins] = React.useState(['story-director'])

  return (
    <Stack gap={14}>
      <Section title="对话基础" variant="settings">
        <SettingRow title="联网搜索" description="仅影响当前对话">
          <Switch label="联网搜索" checked={enabled} onCheckedChange={setEnabled} />
        </SettingRow>
        <SettingRow title="推理强度">
          <Select
            label="推理强度"
            value={effort}
            onValueChange={setEffort}
            options={[
              { value: 'low', label: '低' },
              { value: 'medium', label: '中' },
              { value: 'high', label: '高' },
            ]}
          />
        </SettingRow>
        <SettingRow title="玩家称呼">
          <Input
            aria-label="玩家称呼"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </SettingRow>
        <SettingRow title="系统追加指令" layout="vertical">
          <Textarea
            aria-label="系统追加指令"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </SettingRow>
      </Section>

      <Stack gap={6}>
        <ActionInput
          placeholder="输入插件包地址或仓库名…"
          actionLabel="安装"
          clearOnAction
          onAction={(val) => setPlugins((prev) => (prev.includes(val) ? prev : [...prev, val]))}
        />
        <Text variant="caption" tone="secondary">
          已安装：{plugins.join(' · ')}
        </Text>
      </Stack>
    </Stack>
  )
}
```

### 输入框 + 动作组合

- **单输入 + 单主动作**：一律使用 [`ActionInput`](/components/actioninput)（输入框撑满剩余宽度 + 主按钮紧贴右侧同行等高 `32px`）。
- **存在第二个平行入口时**（如「上传 ZIP」）：不要与输入框挤在同一行，放入页面右上角 `PanelHeader` 操作区（`secondary` 按钮）或下方次级入口。

### 拒绝空壳盒子与分组套分组

- 严禁在 `Section` 内再嵌套子分组标题——应拆平为多个平级 `Section`。
- 列表或方案为空时，使用紧凑 [`EmptyState`](/components/emptystate)，新建入口放在 `PanelHeader` 或 `Section.action`，不要渲染一个空大白框只在右边放一个 `+` 按钮。
