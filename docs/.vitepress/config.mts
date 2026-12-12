import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Allen Book',
  description: '公开资料、技术笔记与三套艺术级主题交互电子书',
  lang: 'zh-CN',
  base: '/allen-book/',
  appearance: false,
  lastUpdated: true,

  head: [
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500;700&family=Noto+Serif+SC:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&family=Syne:wght@700;800&display=swap'
      }
    ]
  ],

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '三套主题实验室', link: '/themes/showcase' },
      { text: '阅读指南', link: '/guide/getting-started' },
      { text: '公开资料', link: '/materials/overview' }
    ],

    sidebar: [
      {
        text: '开始阅读',
        items: [
          { text: '使用说明与目录约定', link: '/guide/getting-started' },
          { text: '三套艺术级主题实验室', link: '/themes/showcase' }
        ]
      },
      {
        text: '公开资料库',
        items: [
          { text: '资料索引与交互演示', link: '/materials/overview' },
          { text: 'AI 如何从文字接龙学会办事', link: '/materials/ai-cong-wenzi-jielong-xuehui-banshi' }
        ]
      }
    ],

    search: {
      provider: 'local'
    },

    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    docFooter: {
      prev: '上一章',
      next: '下一章'
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/allen1995/allen-book' }
    ]
  }
})
