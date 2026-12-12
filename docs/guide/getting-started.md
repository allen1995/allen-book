# 使用说明与目录约定

本书用于整理和公开发布各类技术笔记、参考资料与交互演示页面，并支持在顶部导航栏实时切换三套视觉主题。

## 目录结构

```text
allen-book/
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建发布工作流
├── docs/
│   ├── .vitepress/
│   │   ├── config.mts             # 导航栏、侧边栏与站点 base 配置
│   │   └── theme/
│   │       ├── useBookTheme.ts    # 三套主题状态与持久化管理
│   │       ├── custom.css         # VitePress 主题变量映射
│   │       └── components/        # 主题切换器、背景画布与交互组件
│   ├── guide/                     # 指南章节
│   ├── themes/                    # 三套主题实验室
│   ├── materials/                 # 公开资料正文
│   └── index.md                   # 电子书首页
└── package.json
```

## 本地预览与构建

在项目根目录安装依赖后，可以运行以下命令：

```bash
npm install
npm run docs:dev
npm run docs:build
```

## 新增章节步骤

1. 在 `docs/materials/` 或新建分类目录下添加 `.md` 文件。
2. 在 `docs/.vitepress/config.mts` 的 `sidebar` 中登记新章节路径。
3. 推送到 `main` 分支后，GitHub Actions 会自动构建并发布到 GitHub Pages。
