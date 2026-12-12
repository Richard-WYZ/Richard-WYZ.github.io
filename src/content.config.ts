import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { bundlePattern, hasPostFiles, postPattern } from './lib/post-files';
import { postMetadata } from './lib/post-schema';
import { isPublished } from './lib/site';

function bundles(pattern: string) {
  return glob({
    base: './content',
    pattern,
    generateId: ({ entry }) => {
      const [, slug, filename] = entry.split('/');
      return `${filename.split('.')[1]}/${slug}`;
    },
  });
}

const postLoader: Loader = {
  name: 'post-bundles',
  async load(context) {
    const preview = !!context.watcher && import.meta.env.SHOW_DRAFTS !== 'false';
    if (!context.watcher && !hasPostFiles(false)) {
      context.store.clear();
      return;
    }

    await bundles(postPattern(preview)).load({
      ...context,
      parseData(entry) {
        if (entry.filePath?.split(/[/\\]/).at(-3) === 'drafts') {
          return context.parseData({ ...entry, data: { ...entry.data, draft: true } });
        }
        return context.parseData(entry);
      },
    });
    if (preview) return;

    const now = new Date();
    for (const [id, { data }] of context.store.entries()) {
      if (!isPublished(data, now)) context.store.delete(id);
    }
  },
};

const posts = defineCollection({
  loader: postLoader,
  schema: ({ image }) => postMetadata.extend({ image: image().optional() }),
});

const pages = defineCollection({
  loader: bundles(`page/${bundlePattern}`),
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
