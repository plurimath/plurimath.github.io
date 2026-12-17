import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const authorSchema = z.object({
  name: z.string(),
  email: z.string().optional(),
  use_picture: z.string().optional(),
  social_links: z.array(z.string()).optional(),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    categories: z.array(z.string()).default([]),
    authors: z.array(authorSchema).default([]),
    excerpt: z.string().optional(),
    canonicalPath: z.string(),
    schemaType: z.string().default('BlogPosting'),
  }),
});

const functions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/functions' }),
  schema: z.object({
    title: z.string(),
    functionName: z.string(),
    functionType: z.string(),
    canonicalPath: z.string(),
  }),
});

const guide = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guide' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number(),
  }),
});

export const collections = { blog, functions, guide };
