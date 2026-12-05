import { defineCollection, z } from 'astro:content';

// The blog (Journal) collection. Posts are the output of the real content lanes
// (the-pub, on-the-water, lake-life). Every post is drafted, every real claim is
// sourced, and a human sets status: published before it ships. Nothing here states
// an unverified fact. { sample: true } marks placeholder content to replace.
const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
    lane: z.enum(['the-pub', 'on-the-water', 'lake-life']).optional(),
    status: z.enum(['draft', 'published']).default('draft'),
    sample: z.boolean().default(false),
  }),
});

export const collections = { blog };
