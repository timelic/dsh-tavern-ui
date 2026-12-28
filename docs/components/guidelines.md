---
title: 使用与选型规范
order: 2
group:
  title: 设计规范
  order: 0
---

# 使用与选型规范

`@dsh-tavern/ui` 不仅提供统一外观的原语，也通过语义边界与组合组件约束页面一致性。组件全部从根入口 `@dsh-tavern/ui` 导入；独立应用和 DSH 宿主分别加载独立令牌与宿主适配令牌，详见[设计令牌](/components/tokens)。

> 本页为常用速查。完整的设计理念、五类标准页面原型、15 条反模式红线与开发避坑指南，请参阅顶栏[**设计指南**](/guide)专栏（[容器与控件选型](/guide/selection) · [页面原型](/guide/archetypes) · [反模式与推荐方案](/guide/anti-patterns) · [开发避坑](/guide/pitfalls)）。

## 控件选型速查

| 场景语义 | 唯一标准组件 | 不要混用 |
| --- | --- | --- |
| 即时生效的功能开关 | `Switch` | 不要用 `Checkbox` |
| 批量勾选 / 表单提交布尔项 | `Checkbox` | 不要用 `Switch` |
| 2–4 个同级模式或视图切换 | `Segmented` / `Tabs` | 不要用一排散装按钮 |
| 枚举配置值选择 | `Select`（默认浅灰填充 `filled`；长列表可搜用 `Combobox`） | 不要用 `Dropdown` 选值 |
| 点击展开一组动作命令 | `Dropdown` / `Menu` | 不要把命令塞进 `Select` |
| 常驻输入框 + 主动作按钮 | `ActionInput` | 不要手搓 `Stack`/`Inline` 拼接 |
| 批量选择计数与操作条 | `SelectionBar` | 不要各页面自写批量条 |
| 说明提示 vs 警告错误 | 常规说明用 `HelpTip`；警告/错误用 `Alert` | 不要用 `Alert` 堆砌普通说明 |

## 按钮层级

`Button` 收敛为 4 个核心变体：

- **`primary`**：每个视觉区域最多 1 个，用于唯一主目标（对齐 DSH 0.3.0 原生中性墨黑底白字，暗色自动反转）。
- **`secondary`（默认）**：常规次动作，白底 + 极细淡灰描边，与主动作形成明确层次。
- **`soft`**：柔和浅灰高亮入口或激活态胶囊。
- **`ghost`**：工具栏图标（优先用 `IconButton`）、行尾及卡片辅助动作。
- **`danger`**：破坏性动作修饰符（列表用 `ghost + danger`，确认弹窗主按钮用 `primary + danger`）。

> 除 `success` / `warn` / `error` 等语义状态外，全站交互（含 `Switch`、`Checkbox`、`Button primary`）均采用 DSH 0.3.0 单色黑白灰体系。`outline` 与 `toolbar` 为历史兼容别名，已标记废弃，新代码请使用 `secondary` 与 `ghost`。

## 设置行与窄栏排版

在 `Section variant="settings"` 中使用 `SettingRow`：

- `Switch`、`Select`、跳转行（`chevron`）、短 `NumberInput` 以及极短单行文本输入（配合 `Input` 紧凑宽度）保持**水平单行**，不意外折行悬空。
- 长文本输入、`Textarea` 或多控件组合显式使用 `layout="vertical"`，控件 `100%` 满宽对齐。
