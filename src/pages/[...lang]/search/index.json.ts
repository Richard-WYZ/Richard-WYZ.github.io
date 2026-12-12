import type { APIRoute } from 'astro';
import { languagePaths, names, sectionUrl, type Language } from '../../../lib/site';
import { postsFor, postUrl, summary } from '../../../lib/posts';
import { showcase } from '../../../data/showcase';

export const getStaticPaths = languagePaths;

export const GET: APIRoute<{ lang: Language }> = async ({ props: { lang } }) => {
  const articles = (await postsFor(lang)).map(post => ({
    title: post.data.title,
    description: summary(post),
    permalink: postUrl(lang, post),
    content: [post.data.categories[0], ...post.data.tags, post.body].join(' '),
  }));
  const works = showcase(lang).map(work => ({
    title: work.title,
    description: work.description,
    permalink: sectionUrl(lang, work.section),
    content: [names[lang][work.section], ...work.tags].join(' '),
  }));
  return Response.json([...articles, ...works]);
};
