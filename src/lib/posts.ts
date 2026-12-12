import { getCollection, type CollectionEntry } from 'astro:content';
import { hasPostFiles } from './post-files';
import { categories, isPublished, local, type Language } from './site';

export type Post = CollectionEntry<'posts'>;
const previewDrafts = import.meta.env.DEV && import.meta.env.SHOW_DRAFTS !== 'false';
const hasBuildPosts = import.meta.env.PROD && hasPostFiles(false);

export async function postsFor(lang: Language, drafts = previewDrafts) {
  if (!(import.meta.env.DEV ? hasPostFiles(previewDrafts) : hasBuildPosts)) return [];
  const posts = await getCollection('posts');
  const translations = new Map(posts.map(post => [post.id, post.data]));
  const now = new Date();
  return posts.filter(({ id, data }) => {
    if (!id.startsWith(`${lang}/`)) return false;
    const other = lang === 'zh' ? 'en' : 'zh';
    const translation = translations.get(id.replace(`${lang}/`, `${other}/`));
    if (!translation) throw new Error(`Missing ${other} translation for ${id}`);
    const category = categories[lang].findIndex(name => name === data.categories[0]);
    if (category < 0 || categories[other][category] !== translation.categories[0]
      || data.draft !== translation.draft || +data.date !== +translation.date) {
      throw new Error(`Check bilingual category, draft and date for ${id}`);
    }
    return drafts || isPublished(data, now);
  }).sort((first, second) => +second.data.date - +first.data.date);
}

export function slugOf(post: Post) {
  return post.id.split('/')[1];
}

export function postUrl(lang: Language, post: Post) {
  return local(lang, `p/${slugOf(post)}/`);
}

export function summary(post: Post) {
  const intro = post.body?.split('<!--more-->')[0].trim() ?? '';
  return post.data.description || intro.replace(/[#*`>]/g, '').slice(0, 160);
}
