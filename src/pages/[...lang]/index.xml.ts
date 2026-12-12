import type { APIRoute } from 'astro';
import { render } from 'astro:content';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import mdxRenderer from '@astrojs/mdx/server.js';
import rss from '@astrojs/rss';
import { languagePaths, local, names, type Language } from '../../lib/site';
import { postsFor, postUrl, summary } from '../../lib/posts';

export const getStaticPaths = languagePaths;

export const GET: APIRoute<{ lang: Language }> = async ({ props: { lang }, site }) => {
  const text = names[lang];
  const posts = await postsFor(lang, false);
  const container = await AstroContainer.create();
  container.addServerRenderer({ renderer: mdxRenderer });
  const items = await Promise.all(posts.map(async post => {
    const link = postUrl(lang, post);
    const { Content } = await render(post);
    const html = await container.renderToString(Content);
    const content = html.replace(/\b(src|href)="(?![a-z]+:)([^"]*)"/gi, (_, attr, path) =>
      `${attr}="${new URL(path, new URL(link, site))}"`);
    return {
      title: post.data.title, pubDate: post.data.date, link, content,
      description: summary(post), categories: post.data.categories,
    };
  }));
  return rss({
    title: text.site, description: text.description, site: new URL(local(lang), site),
    customData: `<language>${lang}</language>`, items,
  });
};
