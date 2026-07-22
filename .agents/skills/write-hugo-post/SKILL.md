---
name: write-hugo-post
description: Create, translate, revise, or validate bilingual Hugo blog posts for the Richard-WYZ.github.io repository. Use for any task involving posts under content/post, including drafting a new post, turning notes into a post, adding a missing language version, editing or localizing post content, fixing frontmatter or media, and reviewing a post for project compliance. Do not use for ordinary pages, theme changes, site configuration, or deployment-only tasks.
---

# Write Hugo Post

Create and maintain Chinese and English post bundles while preserving this repository's Hugo, multilingual, media, and deployment conventions.

## Follow the Workflow

1. Read the repository-root `AGENTS.md` and inspect `hugo.yaml` before changing a post.
2. Inspect existing posts and taxonomies when they exist. Reuse established conventions and terms.
3. Classify the input as a topic, notes, a full draft, a single-language post, a bilingual post, or a compliance review.
4. For every new post, ask whether the user wants a cover or body images unless the request already states the image preference. Do not generate, download, or add images before this is answered.
5. Ask other questions only when missing information would materially change the topic, audience, position, or result. When the input is sufficient, create the complete first draft directly without requiring outline approval.
6. Write the Chinese version first, then localize it naturally into English.
7. Validate structure, factual support, bilingual consistency, media paths, and Hugo rendering.
8. Report the files changed, slug, draft state, category, tags, sources used, media added, and validation result.

## Create the Post Bundle

Use this structure:

```text
content/post/<lowercase-hyphen-slug>/
|-- index.zh-cn.md
|-- index.en.md
|-- cover.webp
`-- images/
    |-- screenshot.png
    |-- photo.jpg
    `-- diagram.webp
```

- Use a concise semantic English slug containing only lowercase letters, meaningful digits, and hyphens.
- Check for an existing directory before choosing the slug.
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
  - Primary category
image: cover.webp
math: true
---
```

- Set every new post to `draft: true`.
- Keep `draft` explicit. Change it to `false` only when the user explicitly asks to publish, release, or remove draft status.
- When releasing a draft, update `date` in both language files to the actual release date in `Asia/Shanghai`.
- Keep the frontmatter field structure aligned across languages.
- Keep `date`, `draft`, `image`, and `math` identical across languages.
- Localize `title`, `description`, ordinary tags, and categories naturally.
- Omit `image` when no cover exists. Omit `math` when the post does not use mathematics.
- Do not add speculative or unused fields.

## Write and Localize the Article

- Treat Chinese as the primary writing version and English as a faithful localization, not a sentence-by-sentence translation.
- Keep facts, numbers, code, commands, formulas, links, and conclusions consistent across languages.
- Preserve proper names such as Git, Hugo, and Python unless an established localized form is appropriate.
- Begin body sections at `##`; do not repeat the frontmatter title as an H1.
- Place `<!--more-->` after an opening passage that works as a useful homepage summary.
- Add language identifiers to fenced code blocks.
- Let subject complexity determine length. Do not pad a simple topic or truncate necessary reasoning.
- Use clear, restrained, direct prose. Avoid generic scene-setting, canned conclusions, marketing language, and AI boilerplate.
- Write in the first person when appropriate for analysis, judgment, and viewpoint.
- Never invent the author's experiences, emotions, project history, experiments, or test results. Use autobiographical claims only when supplied by the user; otherwise use objective language or ask.
- Do not add an AI-assistance disclosure unless the user requests one.

When editing an existing post:

- Synchronize changes that affect facts, numbers, code, links, claims, conclusions, or structure across languages.
- Allow language-specific grammar, wording, or typography fixes without mechanically changing the other version.
- Create a missing language version before considering the post complete.

## Manage Categories and Tags

- Assign one primary category in normal cases and approximately two to five focused tags.
- Select them without a separate confirmation step and report them to the user afterward.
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
- Put an image in `static/images/` only when it is intentionally shared by multiple posts.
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

For a draft, validate rendering without writing draft output into the nested publication repository:

```powershell
hugo server --buildDrafts --renderToMemory
```

- Confirm the initial in-memory build succeeds, then stop the server before finishing the task.
- Do not leave a validation server or process running.
- Run `hugo --gc` for the normal production build only when the user asks to prepare or publish non-draft output.

## Respect Repository Boundaries

- Treat `public/` as the separate generated-site Git repository described in `AGENTS.md`.
- Do not edit generated HTML by hand.
- Do not delete, replace, or overwrite `public/.git`.
- Do not commit, push, or deploy either repository unless the user explicitly requests that action.
