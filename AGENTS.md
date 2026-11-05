# AGENTS.md

This is a Hugo-based personal website blog using the Stack theme (https://github.com/CaiJimmy/hugo-theme-stack).

## Build Commands

```bash
# Development server
hugo server

# Development server with garbage collection (recommended)
hugo server --gc

# Production build
hugo

# Production build with garbage collection
hugo --gc
```

`hugo` and `hugo --gc` only generate the site. They do not commit or deploy it.

## Repository and Deployment Structure

This project deliberately uses two nested Git working trees that point to the same
GitHub repository but track different branches:

| Directory | Branch | Purpose |
| --- | --- | --- |
| Project root (`D:\project\Richard-WYZ.github.io`) | `main` | Hugo source, content, configuration, theme, and custom assets |
| `public/` | `master` | Generated static site served by GitHub Pages |

Important rules:

- Hugo's default output directory is `public/`.
- The outer repository ignores `/public` so generated files are never committed to
  the source branch.
- `public/` contains its own `.git` directory and must be treated as a separate
  repository. Do not remove or overwrite `public/.git`.
- A successful Hugo build does **not** publish the website. The generated changes
  must be committed and pushed from the `public/` repository before GitHub Pages
  is updated.
- Source changes and generated-site changes belong in separate commits in their
  respective repositories.
- Do not assume that pushing the outer `main` branch deploys the site.

### Deployment Workflow

1. Make and review source/content changes in the project root.
2. Run `hugo --gc` from the project root to generate the production site into
   `public/`.
3. Verify the generated site. If `hugo server` is used, stop the server after
   verification.
4. In the outer repository, commit and push the Hugo source changes to `main`.
5. In `public/`, review the generated diff, then commit and push it to `master`.
6. The GitHub Pages site updates only after the `public/` repository's `master`
   commit is pushed successfully.

Never commit or push either repository unless the user explicitly asks for it.

## Project Structure

```
D:\project\Richard-WYZ.github.io/
├── assets/          # Custom assets (CSS, JS)
├── archetypes/      # Content templates (default.md)
├── content/         # Markdown content
│   ├── post/       # Blog posts
│   ├── page/       # Pages (about, archives, search, links)
│   ├── categories/ # Category index pages
│   └── _index.*.md # Homepage (i18n: zh-cn, en)
├── data/           # Data files (YAML, JSON, TOML)
├── i18n/           # Internationalization files
├── layouts/        # Custom templates (overrides theme)
├── static/         # Static files (favicon.ico, images)
├── themes/Stack/   # Third-party Stack theme
└── hugo.yaml       # Site configuration
```

## Code Style Guidelines

### Frontmatter Format

Both YAML (`---`) and TOML (`+++`) frontmatter are used. Follow the pattern of existing files:

```yaml
---
title: Page Title
date: 2024-01-01
description: Brief description
tags:
  - tag1
  - tag2
categories:
  - category1
---
```

```toml
+++
title = "Post Title"
date = "2024-01-01"
description = "Brief description"
tags = ["tag1", "tag2"]
categories = ["category1"]
math = true
+++
```

### Naming Conventions

- **Content files**: Use lowercase with hyphens, place in `content/post/` or `content/page/`
- **Images**: Store in `static/images/` or within content's folder
- **Permalinks**: Posts use `/p/:slug/`, pages use `/:slug/` (auto-generated)

### Markdown Styling

- Use ATX-style headings: `# H1`, `## H2`, etc.
- Use `<!--more-->` for article summary break
- Math: Inline with `$...$`, block with `\[...\]` or `$$...$$`
- Code: Use triple backticks with language spec: ```python```

### Internationalization

- Primary language: `zh` (Chinese)
- Secondary language: `en` (English)
- Content files support i18n with suffixes: `index.zh.md`, `index.en.md`
- `hasCJKLanguage` is enabled for proper word count/summary in CJK

### Bilingual Post Policy (MANDATORY)

**All blog posts MUST have both Chinese and English versions.**

```
content/post/
└── my-post-slug/
    ├── index.zh.md    # Chinese version (REQUIRED)
    └── index.en.md       # English version (REQUIRED)
```

When creating a new post:
1. Create a folder under `content/post/` with a descriptive slug
2. Create BOTH `index.zh.md` AND `index.en.md` files
3. Use identical frontmatter structure in both files
4. Translate content appropriately for each language

### Hugo Configuration

- Main config: `hugo.yaml` (NOT config.toml)
- Theme: Stack (stored in `themes/Stack/`)
- Main sections: `post`
- Default image field: `image`

### Content Types

**Posts** (`content/post/`):
```yaml
---
title: "Post Title"
date: 2024-01-01
description: Optional description
tags: [tag1, tag2]
categories: [category1]
image: optional-cover-image.jpg
---
```

**Pages** (`content/page/about/`, `content/page/archives/`, etc.):
```yaml
---
title: About
menu:
  main:
    weight: 100
    params:
      icon: user
---
```

### Post Categories (MANDATORY)

Use exactly one primary category for each post. The site currently has four
top-level categories with these Chinese and English mappings:

| Chinese | English | Scope |
| --- | --- | --- |
| 技术分享 | Tech Sharing | Programming, tools, systems, troubleshooting, and technical tutorials |
| 游戏杂谈 | Gaming | Games, play experiences, reviews, and industry observations |
| 资源分享 | Resources | Useful software, websites, media, collections, and learning materials |
| 动漫杂谈 | Anime | Anime, manga, related reviews, and commentary |

- Keep the Chinese and English category semantically aligned using the mapping above.
- Use tags for narrower topics such as Hugo, GitHub Pages, or a specific game.
- Do not introduce another top-level category unless the user explicitly expands this list.

### Custom Layouts

Minimal customizations in `layouts/`. For major changes, prefer templates in `themes/Stack/layouts/` and override here.

### Static Assets

- Favicon: `assets/favicon.ico` (a static copy also serves `/favicon.ico`)
- Avatar: `static/images/avatar.png` (referenced via `src: images/avatar.png`)
- Default share image: `static/images/default-share.png`

### Comments

Comments are disabled (`comments.enabled: false`). Do not add comment sections unless explicitly requested.

### No Testing/Linting

This project has no automated tests or linting. Verify builds by running `hugo server` and checking local output.

### Important Notes

- CJK language support: Keep `hasCJKLanguage: true` in hugo.yaml
- Stack 4 uses Chinese locale `zh` and English `en`; Chinese content uses `.zh.md`.
- Theme overrides use `layouts/_partials/` and `layouts/_shortcodes/`.
- Math rendering: KaTeX enabled, use LaTeX syntax
- Code highlighting: Hugo internal with line numbers enabled
- Image processing: Enabled for both cover and content images
- Git structure: `/public` is ignored by the outer repository but is itself the
  `master` working tree used to publish GitHub Pages

## Theme-Specific

Theme is versioned at `4.0.3` (see `layouts/_partials/footer/footer.html`). When updating Stack theme, check theme documentation: https://stack.jimmycai.com
