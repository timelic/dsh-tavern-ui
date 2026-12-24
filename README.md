# DSH Tavern UI · dumi

独立试验项目，使用 dumi 默认主题。组件源码和合成数据从 dsh-tavern-ui 的 d0a539c 复制，后续修改不会自动同步。组件包在 kit，Markdown 文档在 docs，复杂示例在 demos。保留原 AGPL 许可证。

使用 Node 24 和 npm，运行 `npm ci`，首次执行浏览器测试前用 `npx playwright install chromium` 安装 Chromium。`npm test` 构建组件包、文档和静态页面，并运行浏览器检查。

本地浏览可执行 `npm run build`，再用 `npm run preview`（需要 Python 3）。打开 [按钮](http://127.0.0.1:6007/components/button/) 或 [图标](http://127.0.0.1:6007/components/icon/)。若已有静态服务，仅重新构建后刷新即可。站点部署在域名根路径。

示例直接导入 @dsh-tavern/ui，在独立环境使用 Seekbuddy 的 DSH 基础组件与配色。宿主专用入口保留，未接入酒馆运行时。页面样板只修改内存中的合成数据。Icon 使用自动 API 表格，Button 的转发引用类型在 dumi 2.4.59 下只解析出 ref 和 key，改用人工核对的常用参数。
