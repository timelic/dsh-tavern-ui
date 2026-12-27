# @dsh-tavern/ui

DSH Tavern 的 React 组件与主题令牌。需要 React 和 React DOM 18.2 或 19。

```tsx
import '@dsh-tavern/ui/tokens/standalone.css'
import '@dsh-tavern/ui/style.css'
import { Button, TavernUIProvider } from '@dsh-tavern/ui'

export function Example() {
  return <TavernUIProvider><Button variant="primary">保存</Button></TavernUIProvider>
}
```

DSH 插件可将独立主题替换为 `@dsh-tavern/ui/tokens/dsh-host.css`。
[组件文档和示例](https://github.com/timelic/dsh-tavern-ui)
