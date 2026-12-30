import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const article = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(), date: z.coerce.date(), updated: z.coerce.date().optional(), description: z.string().default(''),
    tags: z.array(z.string()).default([]), categories: z.array(z.string()).default([]), series: z.array(z.string()).default([]),
    draft: z.boolean().default(false), legacySlug: z.string().regex(/^[^/\s]+$/),
    image: z.string().optional(),
  }),
});
const project = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(), description: z.string(), href: z.string().min(1),
    tags: z.array(z.string()).default([]), featured: z.boolean().default(false),
    order: z.number().default(100),
  }),
});
const book = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/books' }),
  schema: z.object({
    title: z.string(), description: z.string(), href: z.string().min(1).optional(),
    year: z.number().optional(), event: z.string().optional(), status: z.string().optional(), coverImage: z.string().url().optional(), order: z.number().default(100),
  }),
});
export const collections = { articles: article, projects: project, books: book };
