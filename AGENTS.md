# AGENTS.md

This repository contains RIX's bilingual personal site. Astro generates a static site with a Stack-inspired layout. The active site uses `astro.config.mjs`, `src/`, `content/`, `assets/` and `static/`. The vendored `themes/Stack/` directory is reference material.

## Development and verification

- Use the Node.js version range in `package.json`. Install locked dependencies with `npm ci` on a fresh checkout.
- `npm run dev` starts a local Astro server. It includes draft articles by default. Set `SHOW_DRAFTS=false` in the child process to preview the public selection.
- `npm run check` checks types. Perform lightweight checks appropriate to the changes. Check both languages and responsive layouts when changing pages. Stop any preview server started for verification.
- Run `npm run build` only when the user requests a production build. It generates `dist/`. `npm run preview` serves that result locally.
- No automated test suite is configured. Follow the user's global authorization and temporary-file rules.

## Repository and deployment

- Maintain source on `main`. Commit, push, dispatch a workflow or change Pages settings only when explicitly requested. A push to `main` that changes site files initiates a public deployment.
- Keep `/public`, `/dist`, `/.astro` and `/node_modules` ignored. Preserve `publicDir: './static'` and `outDir: './dist'`. Never hand-edit generated HTML or commit `dist/`.
- The legacy `master` branch and nested `public/` repository are reserved for rollback pending the owner's acceptance of the live site. Preserve both, including `public/.git`, until the owner explicitly confirms cleanup. Never sync build output to `public/` or push generated files to `master`.
- Use GitHub Actions as the Pages source. Keep the Pages custom domain aligned with `static/CNAME`, which Astro reads at configuration time. Preserve `static/.nojekyll`.

### Deployment workflow

1. Review the source diff and untracked files. Keep all required assets and the lockfile in the source commit. Check `git -C public status --short --branch` if the legacy repository is present.
2. `.github/workflows/pages.yml` runs on site changes under `src/`, `content/`, `assets/` and `static/`, changes to the Astro, TypeScript and npm configuration, and changes to the workflow itself. Update its path filters when adding build inputs elsewhere.
3. Pull requests targeting `main` run `npm ci`, `npm run check`, `npm run build` and output checks. Only pushes and manual runs on `main` may upload `dist/` and deploy through the `github-pages` environment. Keep deployment permissions isolated to the deploy job.
4. For authorized releases, verify the Actions run against the pushed commit and check both languages, static assets, RSS, sitemap and draft exclusion on the custom domain. For a manual release use **Actions → Astro Pages → Run workflow** on `main`.

## Project structure

| Path | Responsibility |
| --- | --- |
| `astro.config.mjs` | Static output, domain, Markdown, MDX, math, legacy redirects and sitemap |
| `src/content.config.ts` | Frontmatter schemas, bilingual bundle IDs and exclusion of unpublished bundles before asset generation |
| `src/lib/site.ts` | Locale, navigation, category pairs and paths |
| `src/lib/posts.ts` | Publication rules, summaries and article URLs |
| `src/pages/[...lang]/` | Chinese and English page routes, search index and RSS |
| `src/layouts/`, `src/components/`, `src/styles/` | Shared layout, components and styles |
| `src/data/showcase.ts` | Project and lab entries |
| `content/page/` | Editable links and about pages |
| `content/post/` | Bilingual posts and their media |
| `assets/` | Imported artwork and icons |
| `static/` | Files copied verbatim, including standalone web demos and games |

Use the six primary sections Home, Blog, Projects, Lab, Links and About. Finished games can appear in Projects and prototypes in Lab. Keep archives, search, tags and categories accessible. Comments remain disabled unless explicitly requested.

## Bilingual post policy (mandatory)

- Write Chinese (`zh`) as the primary language and English (`en`) as the secondary language. Chinese URLs start at `/`, English URLs at `/en/`.
- Create one descriptive lowercase hyphenated folder per post. Always keep both `content/post/<slug>/index.zh.md` and `content/post/<slug>/index.en.md`.
- Use matching YAML frontmatter structure and natural translations. Keep `date`, `draft`, `image` and `math` aligned. Start new posts as drafts. Publish only when explicitly requested.
- Preserve `/p/<slug>/` and `/en/p/<slug>/`. Check both versions when editing posts.
- Follow `.agents/skills/write-astro-post/SKILL.md` for writing and review.

```yaml
---
title: Post title
date: 2026-12-12
description: Brief description
draft: true
tags: [Astro]
categories: [Tech Sharing]
image: cover.webp
---
```

Use exactly one primary category per post. Keep the Chinese and English category semantically aligned.

| Chinese | English | Scope |
| --- | --- | --- |
| 技术分享 | Tech Sharing | Programming, tools, systems, troubleshooting and technical tutorials |
| 游戏杂谈 | Gaming | Games, play experiences, reviews and industry observations |
| 资源分享 | Resources | Useful software, websites, media, collections and learning materials |
| 动漫杂谈 | Anime | Anime, manga, related reviews and commentary |

Use tags for narrower topics. Do not introduce another top-level category unless the user explicitly expands this list.

## Markdown and assets

- Use ATX headings beginning at `##` in posts. Mark the summary break with `<!--more-->`. Give fenced code blocks a language.
- Use `$...$` for inline formulas and `$$...$$` for display math. The site uses KaTeX and Shiki with line numbers.
- Keep post images in the post folder and link them relatively. `image` points to an optional cover. Only posts with `draft: false` whose date has arrived belong in a production build. Verify that draft-only images and future posts are absent from `dist/` when changing publication rules.
- Treat all files in `static/` as public. Shared images live under `static/images/`. Files committed to a public repository are visible even when excluded from Pages.
- Favicon sources are `static/favicon.svg` and `static/favicon.ico`. Use `static/apple-touch-icon.png` for mobile bookmarks. Preserve `static/images/avatar.png` and `static/images/default-share.png`.
- Keep standalone web exports under `static/games/<slug>/` or `static/demos/<slug>/` and register them in `src/data/showcase.ts`. Load game assets only when the visitor opens a game.
