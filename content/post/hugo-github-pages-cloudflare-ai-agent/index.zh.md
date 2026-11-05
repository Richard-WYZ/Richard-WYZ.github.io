---
title: "使用Hugo与AI搭建个人博客"
date: 2026-07-22
description: "配置 Hugo 、GitHub Pages 部署和 Cloudflare 自定义域名代理，并用 AI Agent 提供帮助，创建双语文章与检查。"
draft: true
tags:
  - Hugo
  - GitHub Pages
  - Cloudflare
  - AI Agent
categories:
  - 技术分享
image: cover.webp
---

由于该博客就是用Hugo搭建的，因此就写一下如何搭建吧。虽然个人博客大概率没什么人看，但是搭建博客本身也是有一些好处的，比如记录一些技术和问题，这样遇到类似问题有记录就可以回顾。当然，如果很懒很佛系，其实搭这么个博客本质上可能也只是起到一个找工作提高竞争力的作用...

不过现在有了AI，写个帖子其实也没有很费劲了，自己码字固然有他的乐趣，但是如果真的很懒也是可以让AI先生成一点再自己改改的，尤其是codex这类还可以自动生图，弥补了很多找图画图的麻烦。不过通篇都是AI生成那成了AI写博客也是怪怪的...

碎碎念完，就开始具体说一下如何构建个人网站吧。

首先，Hugo作为一个开源的框架，使用是完全免费的，并且好看的主题也可以免费从社区获取。这代表只要理解了一些基本的原理，甚至完全不理解交给AI，你就可以获得一个不错的网站了。当然，你要是有点开源精神，就可以把Hugo和主题和我一样放在copyright下面，这样也算是宣传了一下这个开源项目。

拥有了网站，那么就只剩下了如何挂到公网以及如何写帖子了。市面上有很多免费的网站托管，当然自建服务器也是一种方案。但是不管是域名还是自建服务器，如果在中国国内都是需要报备的。要是不想报备就得找外面的服务器以及从外面买域名。这样一来可能就会遇到国内不好访问的问题，因此我们需要用大善人cloudflare来让我们的网站能够被国内访问到，至于原理我到时候再写一个帖子单独讲讲吧，这里就不展开了。

<!--more-->

## 整体说明

![从素材、AI Agent、Hugo 构建到 GitHub Pages 和 Cloudflare 的完整流程](images/workflow.zh-cn.png)

- **写作侧**：笔记与需求进入 AI Agent，生成 Markdown、双语版本和配图；人工复核后由 Hugo 构建。
- **托管侧**：GitHub 保存源码，GitHub Actions 或发布分支保存并提供构建结果。
- **访问侧**：域名由 Cloudflare 托管 DNS；启用代理后，请求先到 Cloudflare，再回源到 GitHub Pages。

整个系统的关键边界是：Hugo 只负责生成站点，GitHub Pages 才负责发布；Cloudflare 只代理已经能正常访问的 Pages 站点，不能替代 Pages 的域名绑定。

## 1. 创建 Hugo 站点

先安装 Git 和 Hugo。不同系统Hugo的安装方法在官网链接 https://gohugo.io/installation/ 里有。我用的Windows，Windows有多种安装方式，winget和Chocolatey都是不错的。前者作为微软自家的包管理器，功能已经相当完善。Chocolatey作为老牌包管理器，唯一的问题可能是你还要先安装一下Chocolatey。选择上看你自己的喜好即可。

新建hugo项目很简单，代码如下，'my-site'换成你自己想叫的名字即可，或者直接在github上建好仓库拉到本地再用拉下来的文件夹初始化Hugo。

本地创建：

```powershell
hugo new site my-site
Set-Location my-site
git init
```

拉取后初始化：

TODO

接下来是选择主题。主题在 https://themes.gohugo.io/ 下有很多，选一个看着顺眼的就行。并按主题文档里一般都会提供安装教程。大部分的主题都是以 Git 子模块方式安装，安装时通常是下面的结构：

```powershell
git submodule add <THEME_REPOSITORY_URL> themes/<THEME_NAME>
```

由于Hugo同时支持yaml，toml，json等多种格式，因此主题安装后的配置文件也是各不相同。虽然格式不一样，但是该有的字段和配置都是有的，有了AI应该很好上手。具体的配置参考下面的yaml：

```yaml
baseURL: https://www.example.com/
languageCode: zh-cn
title: 我的个人网站
theme: THEME_NAME

permalinks:
  post: /p/:slug/

params:
  mainSections:
    - post
```

`baseURL` 要写最终公开地址，也就是你买的个人域名，并保留结尾的 `/`。如果还没有个人域名，可以先填 `https://USERNAME.github.io/`，（USERNAME就是你的github用户名）这个是github pages的默认地址，只要要用到github pages服务就只能建一个这个名字的仓库。具体的如何开启github pages之后会详细的说明。Hugo 官方建议只配置偏离默认值的项目，这样配置文件更容易维护。

### 内容目录与 Front Matter

接下来讲一讲怎么建帖子。文章一般放在 `content/post/`。如果站点需要中英文版本，可以使用同一个 Page Bundle：

```text
content/post/my-first-post/
├── index.zh-cn.md
├── index.en.md
├── cover.webp
└── images/
```

建议每篇新文章先保持草稿状态，当然不打草稿也是可以的。

```yaml
---
title: "第一篇文章"
date: 2026-07-22
description: "这篇文章解决什么问题"
draft: true
tags:
  - Hugo
categories:
  - 技术分享
image: cover.webp
---
```

本地预览时包含草稿，确认无误后再把 `draft` 改为 `false`。预览可以用下面的命令：

```powershell
hugo server --D
```

按 `Ctrl+C` 停止预览服务器。生产构建使用：

```powershell
hugo build
```

默认情况下，生成结果位于 `public/`。运行构建命令并不等于网站已经发布。

## 2. 部署到 GitHub Pages

个人站点通常使用名为 `USERNAME.github.io` 的仓库。部署有两种常见方式，选择一种即可。

### 方式 A：GitHub Actions 自动构建

对于新站点，优先考虑 GitHub Actions：源码放在 `main`，每次推送后由工作流安装指定版本的 Hugo、执行构建、上传 Pages artifact，再部署到 GitHub Pages。仓库的 **Settings → Pages → Source** 需要选择 **GitHub Actions**。

Hugo 官方维护了一份完整的 Pages 工作流。与其长期复制一份会过期的 Action 版本号，更稳妥的做法是从[官方 GitHub Pages 部署指南](https://gohugo.io/host-and-deploy/host-on-github-pages/)复制当前模板，再按主题调整 Hugo、Node.js 或 Dart Sass 版本。工作流的核心阶段应当保持清晰：

```yaml
permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    steps:
      - name: Checkout source and submodules
        # actions/checkout
      - name: Configure Pages
        # actions/configure-pages
      - name: Install a pinned Hugo version
      - name: Build
        run: hugo --gc --minify
      - name: Upload Pages artifact
        # actions/upload-pages-artifact, path: ./public

  deploy:
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        # actions/deploy-pages
```

占位注释不能直接执行；它们用来说明完整官方模板中的职责划分。固定 Hugo 版本可以避免本地和 CI 因版本漂移产生不同结果。

### 方式 B：单独发布 `public/` 分支

另一种方式是把源码保存在 `main`，把 `public/` 作为独立 Git 工作树或嵌套仓库，发布到 `master` 或 `gh-pages`。这种方式适合已经采用双工作树结构的站点：

```powershell
# 在源码仓库根目录
hugo --gc

# public/ 是独立仓库
Set-Location public
git status --short
git add .
git commit -m "deploy: update site"
git push origin master
```

这里有三个容易忽略的规则：

1. 源码与生成结果属于两个提交，不要混在一起。
2. 不要删除或覆盖 `public/.git`。
3. 推送源码分支不代表部署完成；GitHub Pages 只有在发布分支更新后才会变化。

这种分支发布方式与 Actions artifact 部署是两套流程，不应在同一个站点里同时启用。

## 3. 用个人域名连接 GitHub Pages

下面以 `www.example.com` 为主域名、`example.com` 为裸域名为例。GitHub 建议同时配置裸域名和 `www`，并会根据 Pages 中保存的主域名在两者之间建立重定向。

### 先完成 GitHub 侧的域名验证

在 GitHub 个人账户的 **Settings → Pages** 中添加并验证 `example.com`。GitHub 会给出一个 TXT 记录，形式类似：

```text
_github-pages-challenge-USERNAME.example.com  TXT  <VERIFICATION_CODE>
```

把它添加到 Cloudflare DNS，并永久保留。TXT 记录不经过 Cloudflare 代理，它用于降低域名被其他 GitHub Pages 仓库接管的风险。GitHub 也明确建议不要使用 `*.example.com` 这样的通配 DNS 记录。

然后进入网站仓库的 **Settings → Pages → Custom domain**，填写 `www.example.com` 并保存。

### 在 Cloudflare 添加 DNS 记录

刚开始配置时，建议先把网站记录设为 **DNS only（灰色云朵）**，让 GitHub 能直接检查 DNS 并签发证书：

| 类型  | 名称                               | 目标                 | 初始状态 |
| ----- | ---------------------------------- | -------------------- | -------- |
| CNAME | `www`                              | `USERNAME.github.io` | DNS only |
| A     | `@`                                | `185.199.108.153`    | DNS only |
| A     | `@`                                | `185.199.109.153`    | DNS only |
| A     | `@`                                | `185.199.110.153`    | DNS only |
| A     | `@`                                | `185.199.111.153`    | DNS only |
| TXT   | `_github-pages-challenge-USERNAME` | GitHub 提供的验证码  | DNS only |

`www` 的 CNAME 要直接指向 `USERNAME.github.io`，不要带仓库名。裸域名也可以使用 DNS 服务商支持的 `ALIAS` 或 `ANAME`；上表使用的是 GitHub 官方公布的四个 IPv4 地址。IPv6 是可选项，但如果添加 AAAA 记录，也应保留 A 记录以兼容只有 IPv4 的网络。

等待 GitHub Pages 显示 DNS check successful，并在可用时勾选 **Enforce HTTPS**。证书签发可能不是即时完成的，因此不要在这一步频繁删除再添加域名。

## 4. 打开 Cloudflare 代理与 HTTPS

确认 `https://www.example.com/` 能直接从 GitHub Pages 正常打开后，再把用于网站流量的 CNAME 和 A 记录切换为 **Proxied（橙色云朵）**。验证用的 TXT 记录保持不变。

Cloudflare 的 **SSL/TLS → Overview** 建议选择 **Full (strict)**。此模式会同时加密访客到 Cloudflare、Cloudflare 到 GitHub Pages 的连接，并验证源站证书；前提是 GitHub 已经为自定义域名签发了有效证书。不要使用 Flexible：它会让 Cloudflare 以 HTTP 回源，容易造成重定向循环，也失去端到端加密。

可以再开启 **Always Use HTTPS**。缓存方面先保留 Cloudflare 默认行为；如果启用“Cache Everything”一类规则，要同时设计更新后的清缓存策略，否则刚发布的 HTML 可能仍显示旧版本。

常用检查命令：

```powershell
Resolve-DnsName www.example.com
curl.exe -I https://www.example.com/
curl.exe -I https://example.com/
```

启用代理后，DNS 查询返回 Cloudflare 的 Anycast 地址是正常现象。此时应重点检查 HTTPS 证书、状态码、`location` 跳转和最终页面，而不是期待查询结果仍显示 GitHub Pages 的 IP。

## 5. 让 AI Agent 加速写作

AI Agent 最适合承担重复、可检查的步骤，而不是替作者决定所有内容。一个稳定的工作流是：

1. 输入主题、目标读者、关键结论和可靠资料。
2. 让 Agent 先检查仓库规则、现有分类、文章结构和图片约定。
3. 先写主语言版本，再自然本地化到第二语言。
4. 生成封面和流程图，并检查每个引用路径。
5. 启动包含草稿的本地预览，确认 Hugo 构建成功后关闭服务。
6. 人工检查事实、语气、命令与截图，再决定是否发布。

把约束写进仓库根目录的 `AGENTS.md` 或类似说明文件，效果通常比每次重复提醒更稳定。例如：

```markdown
- 每篇文章必须包含 index.zh-cn.md 和 index.en.md。
- 新文章默认 draft: true，未经明确要求不要发布。
- 封面放在文章目录，正文图片放在 images/。
- 不要编造个人经历、测试结果或引用来源。
- 修改后运行 Hugo 草稿预览并关闭验证进程。
- 未经明确要求，不要 commit、push 或部署。
```

然后给 Agent 一个包含验收标准的任务，而不是一句“帮我写博客”：

```text
为 Hugo 站点创建一篇中英文文章，主题是……
读者是……，希望读完后能够……
必须包含：背景、可执行步骤、常见错误、参考资料。
使用现有分类和目录规范；新文章保持草稿。
先核对可能变化的官方文档，再写中文并本地化英文。
生成一张无文字封面和中英文流程图。
最后验证 Front Matter、图片路径、双语一致性和 Hugo 渲染。
不要提交、推送或部署。
```

Agent 的价值不只是生成文字，还包括搜索仓库、保持双语 Front Matter 对齐、发现断链、运行构建和汇总变更。作者仍需要对事实、观点和最终发布负责。

## 常见问题

### 页面样式正常，但链接仍跳到 `github.io`

检查 `hugo.yaml` 的 `baseURL`，并重新构建。旧的绝对链接可能已经写进 `public/`。

### GitHub 一直无法签发 HTTPS 证书

先把 Cloudflare 记录切回 DNS only，确认 Pages 中的自定义域名和 CNAME/A 记录正确，等待 DNS 生效后再检查 **Enforce HTTPS**。证书正常后再开启代理。

### Cloudflare 显示 526

Full (strict) 无法验证源站证书。确认 GitHub Pages 已经为完全相同的主机名签发证书；在此之前不要强行开启代理。

### 发布后仍看到旧页面

先确认 GitHub Pages 的发布任务或发布分支已经更新，再检查 Cloudflare 缓存。Hugo 本地构建成功不能证明远端已经部署。

## 参考资料

- [Hugo：配置文件简介](https://gohugo.io/configuration/introduction/)
- [Hugo：在 GitHub Pages 上托管](https://gohugo.io/host-and-deploy/host-on-github-pages/)
- [GitHub：管理 Pages 自定义域名](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [GitHub：验证 Pages 自定义域名](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
- [Cloudflare：DNS 代理状态](https://developers.cloudflare.com/dns/proxy-status/)
- [Cloudflare：Full (strict) 加密模式](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/)
