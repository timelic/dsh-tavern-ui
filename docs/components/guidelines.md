---
title: 使用与迁移约束
order: 2
group:
  title: 设计规范
  order: 0
---

# 使用与迁移约束

本页提炼自 DeepSeek Harness 官方样式规范（`web-styling`、`ui-radius` 与 `ui-design-review-cases`），用于保证 `dsh-tavern` 与酒馆插件在接入 `@dsh-tavern/ui` 时，界面观感与交互习惯与 DSH 原生壳保持完全一致。

## 1. 组件选型速查

| 场景 | 正确选择 | 避免误用 |
| --- | --- | --- |
| 设置页独立分区卡片 | `Section variant="settings"`（R20、`0.5px` 描边、无投影） | 给普通设置卡加多层阴影 |
| 通用独立内容卡片 | `Card`（R16、`border: 0` + `--dsw-elevation-panel`） | 同时写 `border` 与 `box-shadow` 造成双描边 |
| 弹窗内子分组 | `Section variant="plain"` | 在 `Dialog` 里再嵌套圆角卡片 |
| 局部读取失败可重试 | `FailureNotice` + `useRetryNotice`（保留已有数据） | 整页白屏或仅弹瞬时 Toast 后消失 |
| 持续提示 vs 瞬时反馈 | 需回看的用 `Alert`；1–3 秒短暂结果用 `Toast` / `useMessage` | 把等待中/进行中状态放进 `Toast` |
| 普通删除 vs 不可逆清空 | 普通删除用 `Dialog tone="warning"`；清空/覆盖用 `RiskConfirmation` | 给普通删除加繁琐复选框，或给高危清空缺少勾选把关 |
| 标签、开关与视图切换 | 只读微型标用 `Badge` / `StatusBadge`；多选筛选用 `Pill`；互斥面板用 `SegmentedControl` / `SegmentedTabs`；下划线页签用 `Tabs` | 用 `Badge` 绑定 `onClick`，或用一组 `Pill` 做互斥 Tab |
| 短草稿 vs 多行正文 | 回车保存的短指令/备注用 `InlineEditor`；世界书正文用 `Textarea` | 用单行 `Input` 编辑会换行的文本 |

## 2. 样式硬约束（DSH Review 基线）

- **颜色零字面量**：组件样式只消费 `--dsw-alias-*` 语义变量（或 `tokens` 常量），禁止手写十六进制、RGB、`white`/`black` 或静态色板 `--dsw-static-*`。
- **发丝线与圆角尺度**：中性平面边框与分割线一律 `0.5px`（`var(--dsh-hairline-width, 0.5px)`），状态色边框与虚线保持 `1px`。圆角严格落在 `4 / 8 / 12 / 16 / 20 / 28px` 六档（`--dsw-radius-xs` 至 `panel`）；正圆与胶囊（`50%` / `999px`）必须配对 `corner-shape: round`。
- **字重与字号**：业务 CSS 字重不超过 `500`，用字号与前景色阶表达主次；触摸输入（`@media (pointer: coarse)`）下文本框字号不低于 `16px`。
- **悬停与焦点**：所有 `:hover` 必须包在 `@media (hover: hover)` 内；焦点环使用 `--dsw-focus-ring-width` / `--dsw-focus-ring-color`，自动聚焦与 `Esc` 回焦使用上游 `focusWithoutRing`。

## 3. 容器与反馈分层示例

```tsx
import React from 'react'
import { Alert, FailureNotice, Section, SettingRow, Stack, StatusBadge, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [autoSave, setAutoSave] = React.useState(true)
  const [retrying, setRetrying] = React.useState(false)

  return (
    <Stack gap={16}>
      <Section title="DSH 官方设置卡片（R20 无投影）" variant="settings">
        <SettingRow title="自动保存草稿" description="每 30 秒写入本地预览存储">
          <Switch label="自动保存草稿" checked={autoSave} onChange={setAutoSave} />
        </SettingRow>
        <SettingRow title="后台模型连接">
          <StatusBadge tone="success">已连接</StatusBadge>
        </SettingRow>
      </Section>

      <Alert tone="info">持续需要回看的规则说明使用 Alert，不打断当前操作。</Alert>

      <FailureNotice
        message="读取远程预设目录超时，当前仍保留本地缓存列表"
        retryLabel="重试"
        retryBusy={retrying}
        onRetry={() => {
          setRetrying(true)
          window.setTimeout(() => setRetrying(false), 600)
        }}
      >
        保留已有可见数据、在局部提供原位转圈重试，是 DSH 推荐的失败恢复方式。
      </FailureNotice>
    </Stack>
  )
}
```
