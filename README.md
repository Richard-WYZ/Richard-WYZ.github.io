# RIX 的个人博客

中英文静态个人站，使用 Astro、TypeScript 和 Markdown。沿用原 Stack 主题的侧栏、卡片、手绘头像和深浅色偏好。运行和发布只需要 Node.js 与 npm。

## 本地预览

使用符合 `package.json` 中 `engines` 要求的 Node.js。首次检出或依赖锁定文件变更后，先运行 `npm ci`。

```sh
npm run dev
```

打开终端显示的本地地址。`npm run dev` 默认显示本地草稿，设置 `SHOW_DRAFTS=false` 可隐藏草稿。RSS 始终只收录已公开的文章。在 PowerShell 中可用独立子进程预览访客可见的内容。

```powershell
pwsh -NoProfile -Command '$env:SHOW_DRAFTS="false"; npm run dev'
```

按 `Ctrl+C` 停止预览。`npm run check` 可检查 Astro 和 TypeScript 类型。

## 内容入口

中文页面位于根路径，英文使用 `/en/` 前缀。

| 栏目 | 中文路径 | 编辑位置 |
| --- | --- | --- |
| 首页 | `/` | `src/pages/[...lang]/index.astro` |
| 博客 | `/blog/` | 本地草稿在 `content/drafts/`，待公开和已公开文章在 `content/post/` |
| 项目 | `/projects/` | `src/data/showcase.ts` |
| 实验室 | `/lab/` | `src/data/showcase.ts` 和 `src/components/Pathfinding.astro` |
| 链接 | `/links/` | `content/page/links/` |
| 关于 | `/about/` | `content/page/about/` |

站点信息、分类和语言映射在 `src/lib/site.ts`。布局在 `src/layouts/Site.astro`，主题和正文样式在 `src/styles/`。标签页图标使用 `static/favicon.svg` 和 `static/favicon.ico`，手机主屏图标使用 `static/apple-touch-icon.png`。

## 写一篇文章

新文章写在 `content/drafts/<slug>/`，仅供本机开发预览。slug 由小写英文字母、数字和短横线组成，并且在 `content/drafts/` 和 `content/post/` 中都应唯一。中英文正文、封面和配图放在同一目录。

```text
content/drafts/my-first-post/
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

两个版本都从 `draft: true` 开始，保持 `date`、`draft`、`image` 和 `math` 一致。每篇只选一个主分类，中英文对应关系见 `AGENTS.md`。文章网址沿用 `/p/my-first-post/` 和 `/en/p/my-first-post/`。写作技能位于 `.agents/skills/write-astro-post/SKILL.md`。

Git 忽略 `content/drafts/`，请在本地另行备份，切勿用 `git add -f` 强制添加。`static/` 中的文件会直接公开，草稿图片只放在草稿目录内，用相对路径引用。

### 发布文章

准备好公开文章后，运行 `npm run publish-post -- <slug>`。以 `my-first-post` 为例。

```sh
npm run publish-post -- my-first-post
```

命令会校验 slug、中英文文件、元数据和本地图片。若 `content/post/<slug>/` 已存在，命令会中止。校验通过后，命令将两个版本的 `draft` 设为 `false`，将 `date` 更新为 `Asia/Shanghai` 当天的日期，再把整个目录移到 `content/post/<slug>/`。

命令只修改本地文件。提交前检查整个目录，特别是未引用的图片和笔记。确认都可以公开后，将文章目录一起提交并推送到 `main`，GitHub Actions 会自动部署。正式构建只收录 `content/post/` 中 `draft: false` 且已到发布日期的文章。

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

站点改动包括 `src/`、`content/`、`assets/`、`static/`、Astro 和 TypeScript 配置、npm 清单及锁文件、工作流自身。本地草稿由 Git 忽略，日常写作不会触发构建。未来日期的文章在到期后的下一次构建中上线，需要准时发布时可手动触发。

仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。自定义域名在 Pages 设置中管理，保持与 `static/CNAME` 一致，Astro 用它生成规范地址、RSS 和站点地图。部署失败时，先在 Actions 查看失败步骤。要回退内容，可在 `main` 上还原对应的源码改动，再推送发布。

### Hugo 历史版本

[`hugo-final`](https://github.com/Richard-WYZ/Richard-WYZ.github.io/tree/hugo-final) 标签保留了原 `master` 分支最后一次发布的静态网站（提交 `9db6d53`）。旧分支和本地 `public/` 独立仓库已移除。在本地运行 `git show hugo-final:index.html` 可查看当时的首页 HTML。

仓库历史仍然公开。即使旧草稿已迁回本地，过去提交的草稿源码和图片仍可从历史版本中查看。
