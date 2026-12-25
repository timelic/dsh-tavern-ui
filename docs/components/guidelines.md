---
title: 使用与迁移
order: 2
group:
  title: 设计规范
  order: 0
---

# 使用与迁移

v0.2 的组件从 `@dsh-tavern/ui` 根入口导入。独立应用和 DSH 宿主分别使用独立令牌和宿主适配令牌；两者均加载组件样式。详见[设计令牌](/components/tokens)。

使用 `Section` 和 `SettingRow` 组织设置，使用 `Dialog` 或 `Sheet` 展示浮层，使用 `Tabs` 或 `Segmented` 切换视图。短文本可用 `InlineEdit` 编辑，多行文本使用 `Textarea`。

v0.2 不再提供旧版业务组件和图标、Markdown、blocks 子入口。可通过 `Icon` 和 `registerIcons` 使用或扩展图标，业务专用展示由应用自行实现。
