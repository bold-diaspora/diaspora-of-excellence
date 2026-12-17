import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const ALLOWED_TAGS = [
  'Arts & Culture',
  'Black History',
  'Book Review',
  'Breaking News',
  'Business',
  'Community',
  'Diaspora Wins',
  'Economy',
  'Education',
  'Entertainment',
  'Fan Submission',
  'Film & TV',
  'Global Culture',
  'Health & Wellness',
  'Love',
  'Music',
  'Opinion & Commentary',
  'Poems',
  'Politics',
  'Religion',
  'Science',
  'Sports',
  'Tech',
  'Other',
] as const;

const blog = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string().default('Diaspora of Excellence Editorial'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    category: z.string().default('Editorial'),
    tags: z.array(z.enum(ALLOWED_TAGS)).max(5).default([]),
  }),
});

export const collections = { blog };
