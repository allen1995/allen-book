# 使用说明与目录约定

本书以 Markdown 文档为主，按**主题（Topics）**组织不同领域的公开资料与技术笔记。每一页顶部导航栏均提供「下载 MD」按钮，可直接下载当前页面的 `.md` 源文件。

## 目录结构

```text
allen-book/
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建与发布工作流
├── book.toml                      # mdBook 站点与主题配置
├── theme/                         # 三套阅读主题样式与 MD 下载脚本
└── src/
    ├── SUMMARY.md                 # 左侧目录索引（按主题分组）
    ├── README.md                  # 电子书首页
    ├── topics/                    # 按主题分类存放资料
    │   └── ai-agent/              # 示例主题：AI 与智能体
    │       ├── README.md          # 主题概览
    │       ├── *.md               # 单篇资料及同级图片/附件
    │       └── fde-course/        # 多章节专题目录
    └── guide/
        └── getting-started.md     # 本说明文档
```

## 新增主题或资料步骤

1. 在 `src/topics/` 下按主题建目录（如 `src/topics/backend/`、`src/topics/engineering/`），并建议附带一个 `README.md` 作为该主题概览。
2. 将整理好的 `.md` 文档及配图放在对应主题目录下，使用相对路径引用图片或附件（如 `![封面](./cover.jpg)`）。
3. 在 `src/SUMMARY.md` 中添加对应的主题分组（`# 主题名`）与章节链接，即可纳入左侧目录与全站搜索。

## PDF 转 Markdown 说明

- **文字型 PDF**：可直接提取标题、段落、表格和图片并整理为 `.md` 正文。
- **扫描版 / 图片型 PDF**：没有内嵌文字层，需通过 OCR 或多模态识别逐页提取内容，再排版为图文 `.md`。

## 本地预览与构建

```bash
mdbook serve --open
mdbook build
```
