import { defineConfig } from 'dumi'
export default defineConfig({
  locales: [{ id: 'zh-CN', name: '简体中文' }],
  themeConfig: {
    name: 'DSH Tavern UI',
    logo: false,
    nav: [
      { title: '组件', link: '/components/button' },
      { title: '图标', link: '/components/icon' },
      { title: '页面示例', link: '/examples/session' },
    ],
  },
  resolve: { entryFile: './kit/src/index.tsx', atomDirs: [] },
  apiParser: {},
  mfsu: false,
  hash: true,
})
