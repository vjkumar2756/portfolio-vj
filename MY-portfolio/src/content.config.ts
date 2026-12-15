import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  loader: glob({
    pattern: ['**/*.md', '!**/_*.md'],
    base: './src/content/writing',
  }),
  schema: z
    .object({
      title: z.string(),
      subtitle: z.string().optional(),
      description: z.string().optional(),
      excerpt: z.string().optional(),
      pubDate: z.coerce.date().optional(),
      publishedAt: z.coerce.date().optional(),
      updatedDate: z.coerce.date().optional(),
      updatedAt: z.coerce.date().optional(),
      author: z.string().default('Vijay Fulwariya'),
      cover: z.string().optional(),
      coverImage: z.string().optional(),
      coverAlt: z.string().optional(),
      ogImage: z.string().optional(),
      category: z.string(),
      tags: z.array(z.string()).default([]),
      featured: z.boolean().default(false),
      draft: z.boolean().default(true),
    })
    .refine((data) => Boolean(data.description || data.excerpt), {
      message: 'Either description or excerpt is required',
      path: ['description'],
    })
    .refine((data) => !(data.cover || data.coverImage) || Boolean(data.coverAlt), {
      message: 'coverAlt is required when cover or coverImage is set',
      path: ['coverAlt'],
    }),
});

export const collections = { writing };
