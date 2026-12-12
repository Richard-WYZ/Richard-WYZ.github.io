# RIX 的个人博客

中英文静态个人站，使用 Astro、TypeScript 和 Markdown。沿用原 Stack 主题的侧栏、卡片、手绘头像和深浅色偏好。运行和发布只需要 Node.js 与 npm。

## 本地预览

使用符合 `package.json` 中 `engines` 要求的 Node.js。首次检出或依赖锁定文件变更后，先运行 `npm ci`。

```sh
npm run dev
```

打开终端显示的本地地址。开发预览默认包含草稿，RSS 始终只收录已经公开的文章。要在 PowerShell 中预览访客可见的内容，可在独立子进程中关闭草稿。

```powershell
pwsh -NoProfile -Command '$env:SHOW_DRAFTS="false"; npm run dev'
```

按 `Ctrl+C` 停止预览。`npm run check` 可检查 Astro 和 TypeScript 类型。

## 内容入口

中文页面位于根路径，英文使用 `/en/` 前缀。

| 栏目 | 中文路径 | 编辑位置 |
| --- | --- | --- |
| 首页 | `/` | `src/pages/[...lang]/index.astro` |
| 博客 | `/blog/` | `content/post/` |
| 项目 | `/projects/` | `src/data/showcase.ts` |
| 实验室 | `/lab/` | `src/data/showcase.ts` 和 `src/components/Pathfinding.astro` |
| 链接 | `/links/` | `content/page/links/` |
| 关于 | `/about/` | `content/page/about/` |

站点信息、分类和语言映射在 `src/lib/site.ts`。布局在 `src/layouts/Site.astro`，主题和正文样式在 `src/styles/`。标签页图标使用 `static/favicon.svg` 和 `static/favicon.ico`，手机主屏图标使用 `static/apple-touch-icon.png`。

## 写一篇文章

在 `content/post/` 下以小写英文和短横线建立目录。两种语言共用一个 slug，各自有独立的正文和元数据。

```text
content/post/my-first-post/
├── index.zh.md
├── index.en.md
├── cover.webp
└── images/
    ├── workflow.zh-cn.png
    └── workflow.en.png
```

```yaml
---
title: 我的第一篇文章
date: 2026-12-12
description: 简短的文章介绍
draft: true
categories: [技术分享]
tags: [Astro]
image: cover.webp
---
```

正文从二级标题开始。用 `<!--more-->` 标记引言结束，正文插图用相对路径，例如 `![流程图](images/workflow.zh-cn.png)`。没有封面时省略 `image`。文章也支持 MDX、KaTeX 数学公式、代码高亮、行号和复制。

两种语言的日期、草稿状态和分类需要一致。分类对应关系见 `AGENTS.md`。新文章默认为草稿，确认公开时才将两个版本的 `draft` 设为 `false`。文章网址沿用 `/p/my-first-post/` 和 `/en/p/my-first-post/`。写作技能位于 `.agents/skills/write-astro-post/SKILL.md`。

正式构建只保留明确设置 `draft: false` 且已到发布日期的文章。草稿和未来文章的封面、正文配图放在对应文章目录内，使用相对路径引用。`static/` 中的文件会直接公开。公开仓库的访客也能查看已经提交的草稿源码和图片，敏感内容请留在本地。

## 加入网页 Demo 或 Godot 游戏

将可直接运行的 Web 导出包整体放到 `static/games/<slug>/`，保留导出的文件名和相对目录。一般网页 Demo 也可以放在 `static/demos/<slug>/`。游戏资源在打开对应网址时加载。

```text
static/games/forest-run/
├── index.html
├── index.js
├── index.wasm
└── index.pck
```

在 `src/data/showcase.ts` 的 `showcase()` 返回数组中添加作品。原型使用 `lab`，完整作品使用 `projects`。两种语言共用同一个包。

```ts
{
  section: 'lab',
  title: zh ? '森林跑酷' : 'Forest Run',
  description: zh ? '在浏览器里试玩。' : 'Play in the browser.',
  tags: ['Godot'],
  href: '/games/forest-run/index.html',
}
```

先用本地服务器验证资源加载和键盘输入。使用 GitHub Pages 时，优先选择兼容静态托管的 Web 导出设置。需要跨源隔离的多线程游戏应单独核对托管端的响应头。

## 构建与发布

日常只维护 `main`。修改文章、页面或静态资源后，将源码推送到 `main`，GitHub Actions 会构建并发布到 [blog.wyzrichard.site](https://blog.wyzrichard.site/)。在仓库的 **Actions → Astro Pages** 中可以查看每次运行的结果。

如需在本地检查正式版本，运行以下命令。

```sh
npm run check
npm run build
npm run preview
```

Astro 从 `static/` 读取静态资源，将构建结果写入 `dist/`。Git 会忽略 `dist/`，发布时由 GitHub Actions 构建并上传。预览结束后按 `Ctrl+C` 停止服务。

### 自动部署

工作流位于 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)，使用 Node.js 26。依次运行 `npm ci`、`npm run check`、`npm run build`，核对中英文首页、订阅源、站点地图、图标和域名后，将 `dist/` 交给 GitHub Pages。

| 触发方式 | 结果 |
| --- | --- |
| 向 `main` 推送站点改动 | 检查、构建，成功后发布 |
| 向 `main` 提交包含站点改动的 PR | 仅检查和构建 |
| 只改文档、写作技能或 `themes/Stack/` 参考主题 | 跳过工作流 |
| 在 **Actions → Astro Pages → Run workflow** 选择 `main` | 手动构建并发布 |

站点改动包括 `src/`、`content/`、`assets/`、`static/`、Astro 和 TypeScript 配置、npm 清单及锁文件、工作流自身。触发条件按文件路径判断，修改草稿也会触发构建。未来日期的文章在到期后的下一次构建中上线，需要准时发布时可手动触发。

仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。自定义域名在 Pages 设置中管理，保持与 `static/CNAME` 一致，Astro 用它生成规范地址、RSS 和站点地图。部署失败时，先在 Actions 查看失败步骤。要回退内容，可在 `main` 上还原对应的源码改动，再推送发布。

### Hugo 历史版本

[`hugo-final`](https://github.com/Richard-WYZ/Richard-WYZ.github.io/tree/hugo-final) 标签保留了原 `master` 分支最后一次发布的静态网站（提交 `9db6d53`）。旧分支和本地 `public/` 独立仓库已移除。

在本地运行 `git show hugo-final:index.html` 可查看当时的首页 HTML。需要查阅原站点的 Hugo 配置、模板或文章源码时，可打开 `main` 迁移前的最后一次提交 [`1a61d24`](https://github.com/Richard-WYZ/Richard-WYZ.github.io/tree/1a61d24ab75196b6a961b9b1bbaf9897e4fead09)。
