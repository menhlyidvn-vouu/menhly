// src/content.config.ts
import { z, defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

const kienThucCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/kien-thuc' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),
    pubDate: z.coerce.date(),
    image: z.string().optional(),
  }),
});

export const collections = {
  'kien-thuc': kienThucCollection,
};