---
name: write-astro-post
description: Create, translate, revise, validate, or publish bilingual Markdown blog posts for the Richard-WYZ.github.io Astro site. Use for posts under content/drafts and content/post, including drafting from notes, adding a missing language version, localizing content, fixing frontmatter or media, and reviewing a post for project compliance. Do not use for ordinary pages, theme changes, site configuration, or deployment-only tasks.
---

# Write Astro Post

Create and maintain Chinese and English Markdown posts while preserving this Astro site's multilingual, media, and publishing conventions.

## Follow the Workflow

1. Read the repository-root `AGENTS.md` and inspect `astro.config.mjs` and the content schema in `src/content.config.ts` before changing a post.
2. Inspect existing posts and taxonomies when they exist. Reuse established conventions and terms.
3. Classify the input as a topic, notes, a full draft, a single-language post, a bilingual post, or a compliance review.
4. For every new post, ask whether the user wants a cover or body images unless the request already states the image preference. Do not generate, download, or add images before this is answered.
5. Ask other questions only when missing information would materially change the topic, audience, position, or result. When the input is sufficient, create the complete first draft directly without requiring outline approval.
6. Write the Chinese version first, then localize it naturally into English.
7. Validate structure, factual support, bilingual consistency, and media paths. Preview both languages in Astro when needed.
8. Report the files changed, slug, draft state, category, tags, sources used, media added, and validation result.

## Create the Post Bundle

Start new posts in `content/drafts/<slug>/` for local development only. Keep both language files together with any optional cover and body images. Reserve `content/post/<slug>/` for posts ready for publication or already public.

```text
content/drafts/<slug>/
|-- index.zh.md
|-- index.en.md
|-- cover.webp
`-- images/
    |-- screenshot.png
    |-- photo.jpg
    `-- diagram.webp
```

- Use a concise semantic English slug containing only lowercase letters, meaningful digits, and hyphens.
- Choose a slug unused in both `content/drafts/` and `content/post/`.
- Git ignores `content/drafts/`. Never force-add it or its contents. Remind the author to back up local drafts separately.
- Always create and retain both language files. Do not leave a post in a single-language state.

## Use YAML Frontmatter

Use YAML for every new post. Start from this shape and omit fields that are not needed:

```yaml
---
title: "Post title"
date: 2026-07-22
description: "A concrete, concise summary"
draft: true
tags:
  - Tag one
  - Tag two
categories:
  - Tech Sharing
image: cover.webp
math: true
---
```

- Set `draft: true` explicitly in both files for each new post. Use the publication command below to release a draft.
- Keep the frontmatter field structure aligned across languages.
- Keep `date`, `draft`, `image`, and `math` identical across languages.
- Localize `title`, `description`, ordinary tags, and categories naturally.
- Omit `image` when no cover exists. Omit `math` when the post does not use mathematics.
- Do not add speculative or unused fields.

## Write and Localize the Article

- Write in Chinese first and localize the post faithfully into natural English. Avoid literal sentence-by-sentence translation.
- Keep facts, numbers, code, commands, formulas, links, and conclusions consistent across languages.
- Preserve proper names such as Git, Astro, and Python unless an established localized form is appropriate.
- Begin body sections at `##` and avoid repeating the frontmatter title as an H1.
- Place `<!--more-->` after an opening passage that works as a useful homepage summary.
- Add language identifiers to fenced code blocks.
- Let subject complexity determine length. Do not pad a simple topic or truncate necessary reasoning.
- Use clear, restrained, direct prose. Avoid generic scene-setting, canned conclusions, marketing language, and AI boilerplate.
- Write in the first person when appropriate for analysis, judgment, and viewpoint.
- Never invent the author's experiences, emotions, project history, experiments, or test results. Use autobiographical claims only when supplied by the user. Otherwise use objective language or ask.
- Do not add an AI-assistance disclosure unless the user requests one.

When editing an existing post:

- Synchronize changes that affect facts, numbers, code, links, claims, conclusions, or structure across languages.
- Allow language-specific grammar, wording, or typography fixes without mechanically changing the other version.
- Create a missing language version before considering the post complete.

## Manage Categories and Tags

- Assign exactly one primary category and approximately two to five focused tags. Choose the matching category pair from the table unless the user explicitly expands the list.

  | Chinese | English |
  | --- | --- |
  | 技术分享 | Tech Sharing |
  | 游戏杂谈 | Gaming |
  | 资源分享 | Resources |
  | 动漫杂谈 | Anime |

- Select the category and tags without a separate confirmation step and report them to the user afterward.
- Inspect existing taxonomy terms before introducing a new one. Reuse established concepts and avoid near-duplicate synonyms.
- Localize ordinary taxonomy terms by language while preserving proper names.
- Keep each Chinese term semantically aligned with its English counterpart.

## Research and Cite Sources

- Use user-provided material first.
- Verify changing or precise claims such as software versions, APIs, standards, news, and numerical data.
- Prefer official documentation, standards, papers, and other primary sources.
- Add direct Markdown links near supported claims. Add `## 参考资料` and `## References` sections when a collected source list improves readability.
- Do not invent citations, links, data, quotations, experiments, or results.
- Run example code or commands only when the user explicitly requests execution.
- Never claim code was tested or commands succeeded unless they were actually run.

## Organize Images

Support `.webp`, `.png`, `.jpg`, and `.jpeg` files.

- Put the cover at the post-bundle root and prefer the basename `cover`, for example `cover.webp`, `cover.png`, `cover.jpg`, or `cover.jpeg`.
- Put article-specific body images under `images/`.
- Reference draft images with relative paths inside the bundle. Keep all draft media out of `static/`, which is public.
- Prefer sharing the same image between language versions.
- When an image contains localized text, use paired names such as `images/workflow.zh-cn.png` and `images/workflow.en.png`.
- Prefer WebP for newly generated general-purpose images, PNG for transparency, screenshots, diagrams, or lossless detail, and JPG/JPEG for photographs or existing assets.
- Do not transcode a suitable existing image merely to normalize extensions.
- Prefer `.jpg` for newly named JPEG files while fully supporting existing `.jpeg` files.
- Ensure the extension matches the actual file format.
- Use lowercase descriptive filenames with hyphens.
- Verify every referenced file exists before adding the reference.
- Use the actual cover filename in `image`, for example `image: cover.jpg`.
- Add meaningful localized alt text to body images.

## Validate Before Completion

Check all of the following:

- Both language files exist under the correct slug.
- YAML frontmatter parses and aligned fields agree.
- Dates and draft states match.
- The summary break, heading hierarchy, and fenced code blocks are valid.
- The category and tags follow the taxonomy rules.
- Local links and media references resolve to existing files with matching formats.
- Both languages agree on facts, numbers, code, links, and conclusions.
- No unsupported claim, invented experience, or fabricated result remains.
- No unrelated file was changed.

When a local preview is needed, start Astro from the repository root. Drafts appear by default. Set `SHOW_DRAFTS=false` in the child process to hide them. Leave each post's `draft` value unchanged for preview.

```powershell
npm run dev
```

- Use the local URL printed by Astro to check `/p/<slug>/` in Chinese and `/en/p/<slug>/` in English. Verify the content, links, and images on both pages.
- Stop the preview server you started when finished, even if validation fails.
- Run `npm run build` only when the user explicitly requests a production build. Its output goes to `dist/`.

## Publish a Draft

1. Run `npm run publish-post -- <slug>` only when the user explicitly asks to publish. The command validates the slug, both language files, metadata, and local images. It stops if `content/post/<slug>/` already exists.
2. The command writes `draft: false` in both files and sets `date` to the current date in `Asia/Shanghai`. It moves the entire bundle to `content/post/<slug>/` without staging, committing, or pushing files.
3. Stage, commit, push, or deploy only with explicit authorization. Review every file in the destination before staging. A push to `main` with the published post triggers GitHub Actions. Leave generated HTML untouched.

Previously committed drafts and images remain visible in public Git history.
