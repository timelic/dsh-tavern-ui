---
title: 设计原则与视觉体系
order: 1
group:
  title: 设计总览
  order: 0
---

# 设计原则与视觉体系

本文档是 `@dsh-tavern/ui` 与 DSH Tavern 全部自有前端页面的视觉、交互与语义准绳，旨在从设计角度指导页面开发与插件扩展。

> **核心理念**：业务页面通过组件库默认样式与语义属性组合，**不引入旧版布局 CSS 壳**（如 `ap-*`、`dsh-tavern-*`、`fork-*`），**不在业务页面内用散装内联 `style={{ ... }}` 覆盖外观**。

## 适用边界

组件规范适用于酒馆及插件提供的标准交互界面，但明确尊重内容创作者的视觉边界：

- **纳入统一规范**：侧栏工作台、设置页、弹窗与抽屉、工具栏、搜索筛选、状态反馈、导入导出与外层导航容器。
- **保留原有边界**：人物卡作者的自定义 HTML、舞台皮肤、模板自定义内容、以及第三方插件内部专属演出区（如骰子 3D 演出、剧情图谱、对话流正文）保留各自的配色与交互表现。

---

## 单色极简视觉体系（对齐 DSH 0.3.0）

全站视觉对齐 **DSH 0.3.0 原生单色极简风格**，以中性墨黑、纯白与浅灰构建清晰层级，降低长期阅读与配置时的视觉疲劳：

- **常规交互单色化**：`Button primary`、`Switch` 开启态、`Checkbox` 选中态均采用中性墨黑（浅色 `#141414`，深色自动反转为近白 `#f2f4f8`），不使用高饱和品牌蓝抢夺注意力。
- **仅状态使用彩色**：仅在表达明确语义状态时引入彩色——`success`（绿）、`warn`（橙）、`error / danger`（红）。
- **语义令牌驱动**：所有颜色、圆角、阴影与层级统一消费 `--dsh-ui-*` 令牌。独立应用加载 `standalone.css`，DSH 宿主内加载 `dsh-host.css` 自动跟随宿主明暗与主题切换，详见[设计令牌](/components/tokens)。

---

## 按钮层级（Action Hierarchy）

`Button` 语义收敛为 4 个核心变体 + 1 个危险修饰符：

| 变体 | 语义定位 | 使用规则 |
| --- | --- | --- |
| **`primary`** | 唯一主目标（开始游玩、保存、安装、生成导出包） | **每个视觉区域或弹窗最多 1 个**；中性墨黑底白字（暗色反转） |
| **`secondary`**（默认） | 常规次动作（取消、上传 ZIP、导入/导出并排） | 白底 + 极细淡灰描边，与 `primary` 形成明确主次 |
| **`soft`** | 柔和浅灰高亮入口或激活态胶囊（如「+ 绑定世界书」、激活筛选） | 用于需要轻微视觉引导但非主提交的入口 |
| **`ghost`** | 工具栏图标、行尾辅助操作、卡片角操作 | 最低视觉噪声；高频通用图标优先使用 [`IconButton`](/components/iconbutton)（自带 Tooltip） |
| **`danger` 修饰符** | 破坏性动作（删除、清空、重置） | 列表/菜单内用 `ghost + danger`；确认弹窗主按钮用 `primary + danger` |

> `outline` 与 `toolbar` 为历史兼容别名，已标记废弃，新代码请统一使用 `secondary` 与 `ghost`。

### 按钮排布纪律

- **主动作居右**：多个按钮同行排列时，**主动作放在最右侧**（如 `[取消] [保存]`、`[上传 ZIP] [安装]`），符合桌面端阅读终点习惯。
- **控制条层级上限**：工作台底部操作区最多并存 **2 层视觉层级**，禁止同时堆叠 `soft` + `ghost` + `secondary` 三种不同风格的按钮排。

```tsx
import React from 'react'
import { Button, Divider, Icon, IconButton, Inline, Stack, Text } from '@dsh-tavern/ui'

export default function ButtonHierarchyDemo() {
  const [log, setLog] = React.useState('点击按钮查看对应语义层级')
  return (
    <Stack gap={12}>
      <Inline gap={8}>
        <Button variant="primary" onClick={() => setLog('primary：每个区域最多 1 个唯一主目标')}>
          开始游玩
        </Button>
        <Button onClick={() => setLog('secondary（默认）：常规次动作，白底细描边')}>
          上传 ZIP
        </Button>
        <Button
          variant="soft"
          icon={<Icon name="plus" size={14} />}
          onClick={() => setLog('soft：柔和浅灰高亮入口或激活胶囊')}
        >
          绑定世界书
        </Button>
        <IconButton name="settings" label="工具栏图标" onClick={() => setLog('ghost / IconButton：工具栏与辅助操作')} />
        <Button variant="ghost" danger onClick={() => setLog('ghost + danger：列表或菜单中的破坏性动作')}>
          删除
        </Button>
      </Inline>
      <Divider />
      <Inline justify="between" align="center">
        <Text variant="caption" tone="secondary" role="status">
          {log}
        </Text>
        <Inline gap={8}>
          <Button onClick={() => setLog('已取消修改')}>取消</Button>
          <Button variant="primary" onClick={() => setLog('已保存（主动作始终居最右）')}>
            保存
          </Button>
        </Inline>
      </Inline>
    </Stack>
  )
}
```

---

## 克制用线与画布比例

减少不必要的分割线与嵌套边框，用留白、微弱底色差和一致的控件比例建立秩序：

- **最多两层表面**：同一页面最多存在画布底（`--dsh-ui-bg`）+ 一层容器，**严禁卡片套卡片**或分组内再套子分组。
- **克制使用分割线**：普通 `<List>` 默认不带行间分割线（`divided={false}`），通过 `gap: 2px` 与悬停圆角高亮区分条目；`<PanelHeader>` 下方紧跟工具栏、搜索框或卡片时不额外加 `divider`。
- **统一画布外框**：所有侧栏主页面与子页面统一用 `<PanelPage>` 包裹（上/左/右 `16px`，下 `20px`，`gap: 12px`），保证各页边缘与节奏一致。
- **唯一页面头部模板**：使用单行 [`PanelHeader`](/components/panelheader)（`17px / 600`，`min-height: 28px`），长说明收进 `help`（`?` 气泡），**不要**把多行说明塞进 `description` 与右侧操作按钮抢宽度。
- **统一控件尺寸比例**：
  - **`md` 控件（`32px` 高 / `8px` 圆角）**：`SearchInput`、常规 `Input`、`Select`、工具栏主按钮、`ActionInput`。
  - **`sm` 控件（`28px` 高 / `6px` 圆角）**：行内操作、卡片底部按钮、设置行操作按钮、筛选胶囊。
  - **单行工具栏**：统一使用 `<Toolbar wrap={false} leading={<SearchInput />} trailing={...} />`，右侧图标按钮默认 `ghost`。

```tsx
import React from 'react'
import { Button, IconButton, PanelHeader, SearchInput, Stack, Text, Toolbar } from '@dsh-tavern/ui'

export default function HeaderToolbarDemo() {
  const [query, setQuery] = React.useState('')
  const [filterOpen, setFilterOpen] = React.useState(false)
  return (
    <Stack gap={12}>
      <PanelHeader title="世界书库" help="长说明收进问号气泡，不占用标题与右侧按钮的横向空间。">
        <Button variant="primary" size="sm">
          新建世界书
        </Button>
      </PanelHeader>
      <Toolbar
        wrap={false}
        leading={
          <SearchInput
            label="搜索世界书"
            placeholder="按标题或关键词检索…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        }
        trailing={
          <>
            <IconButton
              name="filter"
              label="筛选"
              aria-pressed={filterOpen}
              onClick={() => setFilterOpen((v) => !v)}
            />
            <IconButton name="more" label="更多操作" />
          </>
        }
      />
      <Text variant="caption" tone="secondary">
        当前搜索：{query || '（空）'} · 筛选面板：{filterOpen ? '已展开' : '已收起'}
      </Text>
    </Stack>
  )
}
```

---

## 演进原则：改样式只改组件库，不打页面补丁

1. **旧界面只作功能参考，不作样式模板**：重构或新增页面时，旧界面仅用于核对功能清单与交互路径，不机械复刻旧排版。
2. **共性问题沉淀回组件库**：发现通用视觉缺陷、窄栏排版问题或高频组合模式缺失时，优先沉淀到 `@dsh-tavern/ui`，一处打磨、全站受益。
3. **不按侧栏宽度猜测输入方式**：桌面常规尺寸严格按上述比例执行，触屏命中区（≥40–44px）由组件库通过 `@media (pointer: coarse)` 统一适配。

---

## 继续阅读

- [容器与控件选型](/guide/selection) — 什么时候用 List / Card / SettingRow，以及唯一标准的控件决策树
- [五类标准页面原型](/guide/archetypes) — 列表、详情、设置、向导与工作台的标准骨架
- [常见反模式与推荐方案](/guide/anti-patterns) — 15 条验收红线与 Do / Don't 对照
- [开发避坑与样式边界](/guide/pitfalls) — 窄栏、暗色、浮层、CSS 分层与跨端实战经验
