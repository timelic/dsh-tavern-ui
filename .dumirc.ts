import { defineConfig } from 'dumi'
export default defineConfig({
  favicons: ['/favicon.svg'],
  links: [
    { rel: 'preconnect', href: 'https://fonts.loli.net' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.loli.net/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
    },
  ],
  locales: [{ id: 'zh-CN', name: '简体中文' }],
  themeConfig: {
    name: 'DSH Tavern UI',
    logo: false,
    nav: [
      { title: '设计指南', link: '/guide' },
      { title: '组件', link: '/components/tokens' },
      { title: '图标', link: '/components/icon' },
      { title: '页面示例', link: '/examples/session' },
    ],
  },
  resolve: { entryFile: './kit/src/index.tsx', atomDirs: [] },
  apiParser: {},
  mfsu: false,
  hash: true,
})
