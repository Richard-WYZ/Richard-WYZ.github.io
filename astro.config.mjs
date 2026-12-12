import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { readFileSync } from 'node:fs';

const domain = readFileSync(new URL('./static/CNAME', import.meta.url), 'utf8').trim();

export default defineConfig({
  site: `https://${domain}`,
  publicDir: './static',
  outDir: './dist',
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: false,
    },
  },
  redirects: {
    '/zh': '/',
    '/关于': '/about/',
    '/链接': '/links/',
    '/post': '/blog/',
    '/en/post': '/en/blog/',
    '/post/page/1': '/blog/',
    '/en/post/page/1': '/en/blog/',
    '/page': '/',
    '/en/page': '/en/',
    '/page/1': '/',
    '/en/page/1': '/en/',
    '/categories/page/1': '/categories/',
    '/en/categories/page/1': '/en/categories/',
    '/tags/page/1': '/tags/',
    '/en/tags/page/1': '/en/tags/',
    '/en/about-us': '/en/about/',
    '/en/about-hugo': '/en/about/',
    '/en/contact': '/en/about/',
  },
});
