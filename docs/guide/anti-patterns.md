---
title: 常见反模式与推荐方案
order: 4
group:
  title: 实战与避坑
  order: 2
---

# 常见反模式与推荐方案

在多次页面重构与代码评审中，我们总结出 **16 条最容易反复出现的反模式（Anti-Patterns）**。开发新页面或做 Code Review 时，可以逐条对照检查。

---

## 一、控件语义混用

| # | 常见问题（Don't） | 推荐方案（Do） |
| --- | --- | --- |
| 1 | 用 `Checkbox` 当即时功能开关，或用 `Switch` 做批量多选 | 即时生效的开关用 [`Switch`](/components/switch)；多选/随表单提交项用 [`Checkbox`](/components/checkbox) |
| 2 | 用一排散装按钮模拟单选，或在 `SettingRow` 内用 `Segmented` 选枚举配置 | 顶部高频视图/筛选切换用 [`Segmented`](/components/segmentedcontrol)；**设置行内的枚举配置项（无论 2 项还是多项）一律用水平 `SettingRow` + [`Select`](/components/select)** |
| 3 | 用 `Dropdown` 承载选中的配置值，或把动作命令塞进 `Select` | 选值用 `Select` / [`Combobox`](/components/combobox)；动作命令菜单用 [`Dropdown`](/components/dropdown) / [`Menu`](/components/menu) |
| 4 | 同一条目或表单内用两个控件控制同一布尔状态（如卡片右上角 `Switch` + 底部 `Checkbox`） | 单个布尔状态在页面内只保留**唯一主控件**，不重复表达 |

---

## 二、信息噪声与提示滥用

| # | 常见问题（Don't） | 推荐方案（Do） |
| --- | --- | --- |
| 5 | 用 `Alert` 堆砌普通功能介绍、操作引导或说明文案 | 常规说明收进 [`HelpTip`](/components/helptip)（`?`）或一行弱化 `Text(variant="caption" tone="secondary")`；[`Alert`](/components/alert) **仅用于警告、错误或风险提示** |
| 6 | 卡片之间裸夹纯黑正文说明、手写裸 `?` 字符，或封面空占位无浅底边框 | 独立说明降级为弱化 `caption` 或收进 `HelpTip`；所有问号统一用 `<HelpTip>`；媒体/封面空占位带 `--dsh-ui-surface-sunken` 浅底 + 细边框 |

### 推荐方案示例：克制提示与标准设置行

把解释性文案收进 `HelpTip`，枚举项用水平 `SettingRow + Select`，即时开关用 `Switch`，`Alert` 只留给真正需要警惕的风险提示：

```tsx
import React from 'react'
import { Alert, HelpTip, Inline, Section, Select, SettingRow, Stack, Switch, Text } from '@dsh-tavern/ui'

export default function CleanSettingsDemo() {
  const [mode, setMode] = React.useState('balanced')
  const [autoTrim, setAutoTrim] = React.useState(false)

  return (
    <Stack gap={12}>
      <Section title="叙事阻尼" variant="settings">
        <SettingRow
          title={
            <Inline gap={4} align="center">
              <span>判定模式</span>
              <HelpTip label="判定模式说明" content="决定每轮对话后是否自动触发后台温和校准。" />
            </Inline>
          }
        >
          <Select
            label="判定模式"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: 'off', label: '关闭' },
              { value: 'balanced', label: '均衡' },
              { value: 'strict', label: '严格' },
            ]}
          />
        </SettingRow>
        <SettingRow title="超长上下文自动裁剪" description="超过阈值时丢弃最旧楼层">
          <Switch label="超长上下文自动裁剪" checked={autoTrim} onCheckedChange={setAutoTrim} />
        </SettingRow>
      </Section>
      {autoTrim && (
        <Alert tone="warning" title="注意">
          开启自动裁剪后，早期对话细节将不再进入模型上下文。
        </Alert>
      )}
      <Text variant="caption" tone="secondary">
        普通补充说明使用弱化 caption，不用 Alert 堆砌。
      </Text>
    </Stack>
  )
}
```

---

## 三、按钮层级与操作区失控

| # | 常见问题（Don't） | 推荐方案（Do） |
| --- | --- | --- |
| 7 | 同一屏幕/区块出现多个 `primary` 按钮，或继续使用已废弃的 `outline` / `toolbar` | 每个视觉区域最多 1 个 `primary`，其余用 `secondary` / `soft` / `ghost`；同行排列时**主动作放在最右侧** |
| 8 | 工具栏或工作台底部同时混排 3 种以上按钮风格（`soft` + `ghost` + `secondary` 堆成多排） | 底部控制区最多保留 **2 层视觉层级**，次级工具收入菜单或折叠区 |
| 9 | 出现双返回头（如 `← 返回预设` 下再套 `← 标题`），或子页头横排 ≥3 个按钮 | 子页仅允许 1 个 [`SubpageHeader`](/components/subpageheader)；超过 2 个操作（如导出/重命名/删除）一律收进右上角 `⋯` `Dropdown` |

### 推荐方案示例：单返回头 + `⋯` 收纳次级动作

```tsx
import React from 'react'
import { Button, Dropdown, IconButton, Stack, SubpageHeader, Text } from '@dsh-tavern/ui'

export default function CleanSubpageHeaderDemo() {
  const [action, setAction] = React.useState('点击右上角按钮或 ⋯ 菜单查看收口方式')

  return (
    <Stack gap={10}>
      <SubpageHeader
        title="灯塔慢叙事预设"
        backLabel="返回预设"
        onBack={() => setAction('返回预设列表（全页仅保留一个返回头）')}
        actions={
          <>
            <Dropdown
              trigger={<IconButton name="more" label="更多预设操作" />}
              items={[
                { id: 'rename', label: '重命名', onSelect: () => setAction('已触发：重命名') },
                { id: 'export', label: '导出 JSON', onSelect: () => setAction('已触发：导出 JSON') },
                { id: 'delete', label: '删除预设', danger: true, onSelect: () => setAction('已触发：删除预设') },
              ]}
            />
            <Button variant="primary" size="sm" onClick={() => setAction('已保存当前预设')}>
              保存
            </Button>
          </>
        }
      />
      <Text variant="caption" tone="secondary" role="status">
        {action}
      </Text>
    </Stack>
  )
}
```

---

## 四、组合模式重复造轮子

| # | 常见问题（Don't） | 推荐方案（Do） |
| --- | --- | --- |
| 10 | 手写 `Stack` / `Inline` 拼接「输入框 + 提交按钮」或各页面自写「批量选择栏」 | 统一使用 [`ActionInput`](/components/actioninput) 与 [`SelectionBar`](/components/selectionbar)，保证高度、换行与间距全站一致 |
| 11 | 用 `Popover` + `Stack` + 一排 `Button(ghost)` 拼下拉菜单或单选筛选菜单 | 纯命令菜单与单选筛选直接用 [`Dropdown`](/components/dropdown)（配合 `dense` / `selectedId` / `danger`）；仅当浮层顶部必须包含搜索框或 `Segmented` 等复合控件时才用 `Popover`，且下方菜单项必须对齐 `Menu` 左对齐几何，禁止塞入居中 `Button` |
| 12 | 空数据时渲染空壳大白框只在右边放一个 `+` 按钮 | 使用紧凑 [`EmptyState`](/components/emptystate)，把新建动作放在 `PanelHeader` 或 `Section.action` |

---

## 五、容器嵌套、窄栏与表单裁切

| # | 常见问题（Don't） | 推荐方案（Do） |
| --- | --- | --- |
| 13 | 卡片套卡片、分组内嵌套子分组标题、三层边框叠放 | 页面最多两层表面（画布底 + 一层容器），拆平为多个平级 [`Section`](/components/section) |
| 14 | 340–390px 窄栏下设置行输入框掉到下一行左下角悬空 | 极短文本放水平 `SettingRow` 自动紧凑右对齐；长输入或多控件显式使用 `layout="vertical"` 100% 满宽 |
| 15 | 长表单（≥3 字段）直接塞进列表/卡片并发生底部裁切或视觉挤占 | 复杂编辑迁入独立编辑子页（`SubpageHeader` + `ActionDock`）或统一抽屉/弹窗；复选框组用 [`Field`](/components/field) 分组留白并留足底部安全间距 |

---

## 六、遗留样式与裸元素泄漏

| # | 常见问题（Don't） | 推荐方案（Do） |
| --- | --- | --- |
| 16 | 新页面或重构后的页面仍残留历史 CSS 类名（`ap-*` / `dsh-tavern-*` / `fork-*`）、裸 `<button>`/`<input>` 或外观内联 `style={{ ... }}` | 除测试钩子或宿主明确挂载点外一律清零，全部改用 `@dsh-tavern/ui` 语义组件与属性 |

> **自查小技巧**：提交前可以用正则快速扫描目标 `.tsx` 文件是否残留旧类名、废弃变体或裸控件：
>
> ```bash
> grep -En "ap-[a-z0-9-]+|dsh-tavern-[a-z0-9-]+|fork-[a-z0-9-]+|variant=[\"'](outline|toolbar)[\"']|<button\b|<input\b|style=\{\{" path/to/Page.tsx
> ```
