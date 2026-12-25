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

## 在代码中使用

在 CSS 中直接消费 `--dsw-alias-*` / `--dsw-font-*` / `--dsw-radius-*` 变量，或在 TypeScript 中使用导出的类型安全 `tokens` 常量与 [Text](/components/text) 排版组件：

```tsx
import React from 'react'
import { Card, Stack, Text, tokens } from '@dsh-tavern/ui'

export default function SummaryCard() {
  return (
    <Card padding="md" style={{ borderRadius: tokens.radius.lg }}>
      <Stack gap={4}>
        <Text variant="bodyStrong">林舟 · 夜航来信</Text>
        <Text variant="caption" tone="tertiary">
          所有颜色与字号均直接共享 DSH 上游主题，并随宿主自动切换。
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
