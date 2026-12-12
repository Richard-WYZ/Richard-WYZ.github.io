import { z } from 'astro/zod';
import { categories } from './site.ts';

export const postMetadata = z.object({
  title: z.string().trim().min(1),
  date: z.union([z.date(), z.string().trim().min(1)]).pipe(z.coerce.date()),
  description: z.string().default(''),
  draft: z.boolean().default(true),
  categories: z.array(z.enum([...categories.zh, ...categories.en])).length(1),
  tags: z.array(z.string()).default([]),
  image: z.string().min(1).optional(),
  math: z.boolean().optional(),
});
