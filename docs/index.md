---
title: DSH Tavern UI
description: 为 DSH 酒馆和插件作者提供 React 组件、图标和可交互的页面示例。
sidebar: false
toc: false
---

<code src="../demos/Home.tsx" inline></code>

## 开始使用

独立应用先加载主题和样式，再引入组件。酒馆宿主中使用 `@dsh-tavern/ui/tokens/dsh-host.css` 替代独立令牌，组件仍从根入口导入。

```ts
import '@dsh-tavern/ui/tokens/standalone.css'
import '@dsh-tavern/ui/style.css'
import { Button } from '@dsh-tavern/ui'

export default function Start() {
  return <Button variant="primary">开始游戏</Button>
}
```
