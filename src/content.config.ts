import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const ALLOWED_TAGS = [
  'Breaking News',
  'Diaspora Wins',
  'Global Culture',
  'Arts & Culture',
  'Music',
  'Entertainment',
  'Film & TV',
  'Book Review',
  'Poems',
  'Business',
  'Economy',
  'Tech',
  'Science',
  'Health & Wellness',
  'Politics',
  'Black History',
  'Opinion & Commentary',
  'Education',
  'Sports',
  'Religion',
  'Love',
  'Community',
  'Fan Submission',
  'Other',
] as const;

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string().default('Diaspora of Excellence Editorial'),
    pubDate: z.coerce.date(),
    category: z.string().default('Editorial'),
    tags: z.array(z.enum(ALLOWED_TAGS)).max(5).default([]),
  }),
});

export const collections = { blog };
