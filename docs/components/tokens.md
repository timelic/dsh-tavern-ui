---
title: 设计令牌
order: 1
group:
  title: 设计规范
  order: 0
---

# 设计令牌

组件使用自有的 `--dsh-ui-*` 语义令牌。独立应用加载 `@dsh-tavern/ui/tokens/standalone.css`，在 DSH 宿主中加载 `@dsh-tavern/ui/tokens/dsh-host.css` 以映射宿主主题。两种场景都需要加载 `@dsh-tavern/ui/style.css`。

<code src="../../demos/DesignTokens.tsx" inline></code>

## 明暗主题

独立令牌默认使用浅色主题；在根元素设置 `data-dsh-color-scheme="dark"` 可启用深色主题。也可使用 `body[data-ds-dark-theme]`。应用负责保存并切换主题偏好。

```tsx | pure
import '@dsh-tavern/ui/tokens/standalone.css'
import '@dsh-tavern/ui/style.css'
import { tokens } from '@dsh-tavern/ui'

console.log(tokens.surface.bg) // var(--dsh-ui-bg)
```

## 样式分层

`@dsh-tavern/ui/layer-style` 导出 `css`、`standaloneTokensCss`、`hostTokensCss`、`layeredCss`、`layeredHostTokensCss` 和 `wrapLayer`，适用于需要自行注入 CSS 层的宿主。
