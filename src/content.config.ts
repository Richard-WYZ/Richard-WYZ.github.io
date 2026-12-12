import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories, isPublished } from './lib/site';

function bundles(base: string) {
  return glob({
    base,
    pattern: '*/index.{zh,en}.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/^([^/]+)\/index\.(zh|en)\.mdx?$/, '$2/$1'),
  });
}

const postFiles = bundles('./content/post');
const postLoader: Loader = {
  name: 'post-bundles',
  async load(context) {
    await postFiles.load(context);
    if (context.watcher) return;

    const now = new Date();
    for (const [id, { data }] of context.store.entries()) {
      if (!isPublished(data, now)) context.store.delete(id);
    }
  },
};

const posts = defineCollection({
  loader: postLoader,
  schema: ({ image }) => z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().default(''),
    draft: z.boolean().default(true),
    categories: z.array(z.enum([...categories.zh, ...categories.en])).length(1),
    tags: z.array(z.string()).default([]),
    image: image().optional(),
    math: z.boolean().optional(),
  }),
});

const pages = defineCollection({
  loader: bundles('./content/page'),
  schema: ({ image }) => z.object({
    title: z.string(),
    links: z.array(z.object({
      title: z.string(),
      description: z.string(),
      website: z.url(),
      image: image().optional(),
    })).default([]),
  }),
});

export const collections = { posts, pages };
