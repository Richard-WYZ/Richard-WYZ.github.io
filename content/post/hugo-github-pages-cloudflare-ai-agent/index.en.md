---
title: "Build a Personal Site with Hugo, GitHub Pages, Cloudflare, and an AI Agent"
date: 2026-07-22
description: "A practical guide to minimal Hugo configuration, GitHub Pages deployment, a Cloudflare-proxied custom domain, and an AI Agent-assisted publishing workflow."
draft: true
tags:
  - Hugo
  - GitHub Pages
  - Cloudflare
  - AI Agent
categories:
  - Tech Sharing
image: cover.webp
---

A personal website does not necessarily need a database or a permanently running server. Hugo compiles Markdown, templates, and images into static files. GitHub Pages hosts those files, while Cloudflare can manage DNS, edge TLS certificates, and proxying. Add an AI Agent to the writing and validation stages, and the path from notes to a published bilingual post becomes a repeatable workflow.

<!--more-->

## Architecture

The setup has two directions: content moves from left to right into the site, while a reader's request travels through the delivery path to reach the generated pages.

![The complete workflow from source notes and an AI Agent to Hugo, GitHub Pages, and Cloudflare](images/workflow.en.png)

- **Authoring:** notes and requirements go to an AI Agent, which prepares Markdown, localized versions, and images; a human reviews them before Hugo builds the site.
- **Hosting:** GitHub stores the source, while GitHub Actions or a publishing branch provides the generated output.
- **Delivery:** Cloudflare hosts DNS for the domain; once proxying is enabled, requests reach Cloudflare first and then GitHub Pages as the origin.

The important boundary is simple: Hugo generates the site, but GitHub Pages publishes it. Cloudflare should proxy a Pages site that already works; it does not replace the custom-domain binding in GitHub Pages.

## 1. Create the Hugo site

Install Git and Hugo first. Prefer Hugo Extended when the theme needs SCSS, image processing, or other extended features. Create a site and initialize Git:

```powershell
hugo new site my-site
Set-Location my-site
git init
```

Choose a theme and follow its installation guide. A theme installed as a Git submodule usually looks like this:

```powershell
git submodule add <THEME_REPOSITORY_URL> themes/<THEME_NAME>
```

Hugo accepts `hugo.yaml`, `hugo.toml`, and `hugo.json`. This is enough to start in `hugo.yaml`:

```yaml
baseURL: https://www.example.com/
languageCode: en-us
title: My Personal Site
theme: THEME_NAME

permalinks:
  post: /p/:slug/

params:
  mainSections:
    - post
```

Set `baseURL` to the final public URL and keep the trailing `/`. Before adding a custom domain, use `https://USERNAME.github.io/`; after the domain is ready, change it to `https://www.example.com/`. Hugo's documentation recommends defining only values that differ from the defaults, which keeps configuration easier to maintain.

### Content bundles and front matter

Posts normally live under `content/post/`. A bilingual site can keep both languages in one Page Bundle:

```text
content/post/my-first-post/
├── index.zh-cn.md
├── index.en.md
├── cover.webp
└── images/
```

Keep every new post as a draft first:

```yaml
---
title: "My first post"
date: 2026-07-22
description: "The problem this post solves"
draft: true
tags:
  - Hugo
categories:
  - Tech Sharing
image: cover.webp
---
```

Include drafts during local preview, then set `draft` to `false` only when the post is ready:

```powershell
hugo server --buildDrafts
```

Press `Ctrl+C` to stop the preview server. Build the production output with:

```powershell
hugo --gc --minify
```

Hugo writes the result to `public/` by default. A successful build does not mean the site has been deployed.

## 2. Deploy to GitHub Pages

A personal site normally uses a repository named `USERNAME.github.io`. There are two common deployment models; choose one.

### Option A: build with GitHub Actions

GitHub Actions is a good default for a new site. Keep the source on `main`; after each push, the workflow installs a pinned Hugo version, builds the site, uploads a Pages artifact, and deploys it. In the repository, select **Settings → Pages → Source → GitHub Actions**.

Hugo maintains a complete workflow in its [official GitHub Pages deployment guide](https://gohugo.io/host-and-deploy/host-on-github-pages/). Instead of copying Action version numbers that will age inside this article, start with the current official template and adjust the Hugo, Node.js, or Dart Sass versions for your theme. Its responsibilities should remain easy to identify:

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

The placeholders above are explanatory and are not directly runnable; the full official template supplies the Action declarations. Pinning Hugo prevents unexpected differences between local and CI builds.

### Option B: publish `public/` as a separate branch

An established site may keep source on `main` and treat `public/` as a separate Git worktree or nested repository published from `master` or `gh-pages`:

```powershell
# From the source repository root
hugo --gc

# public/ is a separate repository
Set-Location public
git status --short
git add .
git commit -m "deploy: update site"
git push origin master
```

Three details matter:

1. Source and generated output require separate commits.
2. Never delete or overwrite `public/.git`.
3. Pushing the source branch does not deploy the site; Pages changes only after the publishing branch is updated.

Branch publishing and Actions artifact deployment are separate models. Do not enable both for one site.

## 3. Connect a custom domain to GitHub Pages

The following example uses `www.example.com` as the canonical hostname and `example.com` as the apex domain. GitHub recommends configuring both the apex and `www` variants and automatically redirects between them according to the custom domain saved in Pages.

### Verify the domain with GitHub first

In your personal GitHub account, open **Settings → Pages**, add `example.com`, and follow the domain verification instructions. GitHub provides a TXT record similar to:

```text
_github-pages-challenge-USERNAME.example.com  TXT  <VERIFICATION_CODE>
```

Add it to Cloudflare DNS and keep it permanently. TXT records are not proxied; this one helps protect the domain from being claimed by another GitHub Pages repository. GitHub also recommends avoiding wildcard records such as `*.example.com`.

Next, open the website repository and save `www.example.com` under **Settings → Pages → Custom domain**.

### Add the DNS records in Cloudflare

During initial setup, keep the web records **DNS only** so GitHub can inspect DNS directly and issue its certificate:

| Type | Name | Target | Initial status |
| --- | --- | --- | --- |
| CNAME | `www` | `USERNAME.github.io` | DNS only |
| A | `@` | `185.199.108.153` | DNS only |
| A | `@` | `185.199.109.153` | DNS only |
| A | `@` | `185.199.110.153` | DNS only |
| A | `@` | `185.199.111.153` | DNS only |
| TXT | `_github-pages-challenge-USERNAME` | Value supplied by GitHub | DNS only |

Point the `www` CNAME directly to `USERNAME.github.io` without a repository name. The apex can alternatively use an `ALIAS` or `ANAME` if the DNS provider supports it; the table uses GitHub's four published IPv4 addresses. IPv6 records are optional, but GitHub recommends retaining A records when AAAA records are present for networks that still lack IPv6 support.

Wait for Pages to report a successful DNS check, then select **Enforce HTTPS** when it becomes available. Certificate issuance is not always immediate, so avoid repeatedly removing and adding the domain while it is pending.

## 4. Enable Cloudflare proxying and HTTPS

After `https://www.example.com/` works directly through GitHub Pages, switch the CNAME and A records that serve web traffic to **Proxied**. Leave the verification TXT record unchanged.

Under **SSL/TLS → Overview**, select **Full (strict)**. This mode encrypts both the visitor-to-Cloudflare and Cloudflare-to-GitHub Pages connections and validates the origin certificate. It therefore requires GitHub to have issued a valid certificate for the custom hostname. Avoid Flexible mode: it sends HTTP to the origin, loses end-to-end encryption, and can create redirect loops.

You may also enable **Always Use HTTPS**. Keep Cloudflare's default caching behavior initially. If you later add a “Cache Everything” rule, design a purge strategy as well, or newly deployed HTML may remain hidden behind a stale cached response.

Useful checks include:

```powershell
Resolve-DnsName www.example.com
curl.exe -I https://www.example.com/
curl.exe -I https://example.com/
```

Once proxying is enabled, DNS returning Cloudflare Anycast addresses is expected. Check the TLS certificate, status code, `location` redirect, and final page instead of expecting the answer to contain GitHub Pages IP addresses.

## 5. Accelerate publishing with an AI Agent

AI Agents are most useful for repetitive, verifiable work, not for making every editorial decision. A dependable workflow is:

1. Provide the topic, audience, key conclusion, and reliable source material.
2. Ask the Agent to inspect repository rules, existing taxonomies, post structure, and image conventions.
3. Draft the primary language first, then localize it naturally into the second language.
4. Create the cover and diagrams, and verify every referenced path.
5. Run a local preview that includes drafts, confirm Hugo renders successfully, and stop the server.
6. Review the facts, voice, commands, and screenshots yourself before deciding to publish.

Persistent constraints belong in a root-level `AGENTS.md` or a similar repository guide:

```markdown
- Every post must include index.zh-cn.md and index.en.md.
- New posts remain draft: true unless publication is explicitly requested.
- Store the cover in the bundle root and body images under images/.
- Do not invent personal experience, test results, or sources.
- Preview Hugo drafts after editing and stop the validation process.
- Do not commit, push, or deploy without explicit permission.
```

Then give the Agent a task with acceptance criteria instead of only saying “write a blog post”:

```text
Create a Chinese and English Hugo post about ...
The audience is ...; after reading, they should be able to ...
Include background, executable steps, common errors, and references.
Follow the repository's existing taxonomy and bundle conventions; keep it a draft.
Verify changing facts against official documentation before drafting Chinese and localizing English.
Create a text-free cover plus localized Chinese and English workflow diagrams.
Finally validate front matter, image paths, bilingual consistency, and Hugo rendering.
Do not commit, push, or deploy.
```

The value of an Agent extends beyond drafting. It can search the repository, keep bilingual front matter aligned, catch broken references, run builds, and summarize the diff. The author remains responsible for the facts, opinions, and final publication decision.

## Troubleshooting

### The site works, but links still point to `github.io`

Check `baseURL` in `hugo.yaml` and rebuild. Old absolute links may already be present in `public/`.

### GitHub does not issue the HTTPS certificate

Temporarily switch the Cloudflare records back to DNS only. Check the custom hostname in Pages and the CNAME/A records, wait for DNS to propagate, and then inspect **Enforce HTTPS** again. Re-enable proxying only after the certificate works.

### Cloudflare returns error 526

Full (strict) cannot validate the origin certificate. Confirm that GitHub Pages has issued a certificate for the exact hostname before forcing traffic through the proxy.

### The old page remains after deployment

First confirm that the Pages deployment job or publishing branch has actually updated, then inspect Cloudflare caching. A successful local Hugo build does not prove that the remote site was deployed.

## References

- [Hugo: Configuration introduction](https://gohugo.io/configuration/introduction/)
- [Hugo: Host on GitHub Pages](https://gohugo.io/host-and-deploy/host-on-github-pages/)
- [GitHub: Managing a custom domain for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [GitHub: Verifying a custom domain for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
- [Cloudflare: DNS proxy status](https://developers.cloudflare.com/dns/proxy-status/)
- [Cloudflare: Full (strict) encryption mode](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/)
