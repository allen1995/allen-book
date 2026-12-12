# 公开资料索引与交互演示

下面嵌入了自定义 Vue 组件 `InteractiveMaterialFilter`，支持在电子书页面内直接按分类筛选或关键词检索资料。

<InteractiveMaterialFilter />

## 后续资料扩展示例

你可以直接在 `docs/materials/` 下新增任意 Markdown 文档，例如：

- 工具清单与使用手册
- 项目拆解与架构说明
- 代码示例与交互演示页面

## 原始附件放置约定

PDF、图片等不便写成 Markdown 的原始附件，放在 `docs/public/materials/` 目录下，构建后会以站点根路径 `/materials/文件名` 对外提供。正文引用时写站内绝对路径即可，VitePress 会自动补上 `base`（本站为 `/allen-book/`）：

```markdown
[下载 PDF](/materials/example.pdf)
```

页面内展示的封面图不要走 `public`，直接放在同名 `.md` 旁边、用相对路径引用，VitePress 会自动做哈希与压缩：

```markdown
![封面](./example-cover.jpg)
```

新增资料后，记得在 `docs/.vitepress/theme/components/InteractiveMaterialFilter.vue` 的 `items` 默认值里补一条，并在 `config.mts` 侧边栏登记。
