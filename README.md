# RIX 的个人博客

基于 Hugo 与 Stack 主题构建的中英文双语静态博客，通过 GitHub Pages 发布。

## 内容结构

帖子使用 Hugo Page Bundle，并始终提供中英文版本：

```text
content/post/my-post/
├── index.zh-cn.md
├── index.en.md
├── cover.webp
└── images/
    └── example.png
```

详细的帖子创建与维护规范位于项目级 skill：

```text
.agents/skills/write-hugo-post/SKILL.md
```

## 多语言

- 主要语言：简体中文（`zh-cn`）
- 次要语言：英语（`en`）
- 语言及站点参数配置：`hugo.yaml`

## 本地开发

```bash
hugo server --gc
```

生产构建：

```bash
hugo --gc
```

## 仓库与部署

项目采用两层 Git 结构：

- 项目根目录的 `main` 分支保存 Hugo 源码与内容。
- `public/` 是独立 Git 工作树，其 `master` 分支保存 GitHub Pages 静态文件。
- 外层仓库通过 `.gitignore` 忽略 `public/`。

`hugo --gc` 只生成站点，不会自动部署。发布时需要分别提交源码与生成结果：

```bash
# 在项目根目录提交源码
git add -A
git commit -m "update site source"
git push origin main

# 构建并提交 GitHub Pages 输出
hugo --gc
git -C public add -A
git -C public commit -m "deploy site"
git -C public push origin master
```

## 技术栈

- Hugo
- Stack Theme
- GitHub Pages
