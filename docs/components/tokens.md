---
title: 设计令牌 Design Tokens
order: 1
group:
  title: 设计规范
  order: 0
---

# 设计令牌 Design Tokens

`@dsh-tavern/ui` **直接共享上游 DeepSeek Harness（`ui-theme`）** 的整套 `--dsw-*` / `--dsh-*` 设计令牌与明暗主题体系，不另造第二套色板：

- **独立应用 / 预览站**：导入 `@dsh-tavern/ui/tokens.css`（直接同步自上游 `@seekbuddy/dsh-ui/tokens.css` 的 8 份 DSH 主题样式）以及 `@dsh-tavern/ui/theme`（直接导出上游 `light / dark / system` 主题运行时）。
- **DSH 宿主插件**：使用 `@dsh-tavern/ui/host`，无需引入 `tokens.css` 或主题运行时，自动继承 DSH 宿主的明暗主题、自定义字体栈（`--dsh-font-family-text` / `code`）与字号增量（`--dsh-content-font-size`）。

切换右上角明暗主题可实时查看所有令牌的解析值，点击任意色块、字号或圆角卡片即可复制 CSS 变量。

<code src="../../demos/DesignTokens.tsx" inline></code>

## 宿主语义桥接（`--dsh-ui-*` + `--dsw-*` 回退）

为了在酒馆宿主（`tavern.css`、`paper.css`、Dream Skin 等皮肤层）中无需 `!important` 即可响应宿主配色，同时**不引入任何全局覆盖、保持独立站与原生 DSH 默认视觉完全一致**，核心控件与表单表面样式按语义优先读取酒馆现有的 `--dsh-ui-*` 变量，并以原有 `--dsw-*` 变量作为回退：

```css
/* 组件 CSS 消费方式：不在库内声明全局 :root / body 覆盖 */
background: var(--dsh-ui-surface, var(--dsw-alias-bg-layer-1));
border-color: var(--dsh-ui-border-strong, var(--dsw-alias-border-l4));
color: var(--dsh-ui-text, var(--dsw-alias-label-primary));
```

### 最小语义映射表

以下变量名直接对齐酒馆 `tavern-plugin/lib/client-assets/tavern.css` 与引擎统一 UI 架构规范（`ui-architecture.md` §3.2）：

| 语义用途 | 酒馆宿主变量 | 默认回退（DSH 上游） | `tokens.semantic` 访问入口 |
| --- | --- | --- | --- |
| 基础底面 | `--dsh-ui-bg` | `--dsw-alias-bg-base` | `tokens.semantic.surface.bg` |
| 表单与卡片表面 | `--dsh-ui-surface` | `--dsw-alias-bg-layer-1` / `--dsw-alias-settings-card-fill` | `tokens.semantic.surface.control` / `settingsCard` |
| 弱化 / 下沉表面 | `--dsh-ui-surface-sunken` | `--dsw-alias-bg-module-platform` | `tokens.semantic.surface.sunken` |
| 交互悬停底色 | `--dsh-ui-hover` | `--dsw-alias-interactive-bg-hover` | `tokens.semantic.surface.hover` |
| 主文字 | `--dsh-ui-text` | `--dsw-alias-label-primary` | `tokens.semantic.text.primary` |
| 次级文字 | `--dsh-ui-text-secondary` | `--dsw-alias-label-secondary` | `tokens.semantic.text.secondary` |
| 弱化 / 描述文字 | `--dsh-ui-text-muted` | `--dsw-alias-label-tertiary` | `tokens.semantic.text.muted` |
| 默认边框与分割线 | `--dsh-ui-border` | `--dsw-alias-border-l2` | `tokens.semantic.border.default` |
| 强边框 / 悬停边框 | `--dsh-ui-border-strong` | `--dsw-alias-border-l4` / `--dsw-alias-border-l3` | `tokens.semantic.border.strong` / `hover` |
| 强调色 / 聚焦环 | `--dsh-ui-accent` | `--dsw-focus-ring-color` → `--dsw-alias-state-business-primary` | `tokens.semantic.state.accent` / `focusRing` |
| 成功语义色 | `--dsh-ui-success` | `--dsw-alias-state-success-primary` | `tokens.semantic.state.success` |
| 警告语义色 | `--dsh-ui-warn` | `--dsw-alias-state-warn-label` | `tokens.semantic.state.warning` |
| 错误 / 危险色 | `--dsh-ui-error` | `--dsw-alias-state-error-primary` | `tokens.semantic.state.error` |
| 危险悬停浅底 | `--dsh-ui-error-soft` | `--dsw-alias-interactive-bg-hover-danger` | `tokens.semantic.state.errorSoft` |
| 单行字段常规高度（外框） | `--dsh-ui-control-height-md` | `32px` | `tokens.semantic.control.heightMd` |
| 单行字段紧凑高度（外框） | `--dsh-ui-control-height-sm` | `28px` | `tokens.semantic.control.heightSm` |
| 粗指针触控最小高度 / 步进热区 | `--dsh-ui-touch-target-min` | `44px` | `tokens.semantic.control.touchMin` |

同时，`tokens.semantic` 还提供酒馆层级（`tokens.semantic.z.*` → `--dsh-z-*`）、安全区（`tokens.semantic.safe.*` → `--dsh-safe-*`）与动效（`tokens.semantic.motion.*` → `--dsh-motion-*`）的类型安全回退引用。

### 覆盖范围与边界约束

- **已接入核心控件与表单表面**：`Button`（危险态 / Ghost 图标按钮）、`SearchInput`、`Textarea`、`Select`、`Combobox`、`NumberInput`、`ChipInput`、`Field`、`Popover`、`Dropdown`、`Section` / `SettingRow` / `PanelHeader`、`ListItem`、`Slider`、`InlineAdd`、`Alert`、`FailureNotice`、`Divider`、`Text` 及共享选项/弹层微样式。
- **单行表单控件统一外框刻度**：`Select`、`Combobox`、`NumberInput` 均使用 `border-box` 盒模型并对齐 `Input` / `SearchInput` 的 `32px`（`md`）/ `28px`（`sm`）桌面端外框高度，在 `@media (pointer: coarse)` 下统一抬升至不低于 `44px`（含数字步进按钮触控宽度）；动作按钮 `Button` / `IconButton` 保持 `36px`（`md`）/ `28px`（`sm`）不变。
- **保留原有 `tokens` API**：`tokens.color`、`tokens.font`、`tokens.radius`、`tokens.elevation`、`tokens.motion`、`tokens.hairline` 与 `DSH_FONT_SIZE_SPECS` 保持完全不变，不破坏既有调用方。
- **不在本阶段桥接的结构刻度**：字体复合变量（`--dsw-font-*`）、DSH Superellipse 圆角（`--dsw-radius-*`）与 `MenuSurface` 磨砂玻璃描边（`--dsw-alias-border-l1`）继续直连上游 `--dsw-*`，避免酒馆 `--dsh-ui-radius-*`（6/10/14/18px）与 DSH（8/12/16/20px）产生非预期的尺寸漂移。
- **Portal / 顶层弹层继承**：酒馆在 `:root` / `body` 声明 `--dsh-ui-*`，挂载到 `document.body` 或浏览器 Top Layer（`popover`）的 `Popover`、`Combobox`、`Select` 面板可直接继承宿主覆写；局部容器覆写仅作用于该容器子树内的控件。

## 在代码中使用

优先使用 `tokens.semantic` 获取可响应酒馆宿主主题的语义值；如需直接绑定上游 DSH 变量，可继续使用 `tokens.color` / `tokens.font` / `tokens.radius` 与 [Text](/components/text) 排版组件：

```tsx
import React from 'react'
import { Card, Stack, Text, tokens } from '@dsh-tavern/ui'

export default function SummaryCard() {
  return (
    <Card
      padding="md"
      style={{
        borderRadius: tokens.radius.lg,
        borderColor: tokens.semantic.border.default,
      }}
    >
      <Stack gap={4}>
        <Text variant="bodyStrong">林舟 · 夜航来信</Text>
        <Text variant="caption" tone="tertiary">
          默认与 DSH 上游保持一致；在酒馆宿主下自动继承 --dsh-ui-* 主题覆盖。
        </Text>
      </Stack>
    </Card>
  )
}
```

## 独立应用接入明暗主题

非宿主环境可直接从 `@dsh-tavern/ui/theme` 复用上游主题状态（运行在 DSH 宿主内的插件请勿调用）：

```ts
import '@dsh-tavern/ui/tokens.css'
import '@dsh-tavern/ui/style.css'
import { initializeTheme, setThemePreference, useIsDark } from '@dsh-tavern/ui/theme'

initializeTheme() // 恢复 light / dark / system 偏好并写入 body[data-ds-dark-theme]
```
