import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const pageSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  date: z.coerce.date().optional(),
  author: z.string().optional(),
})

export const collections = {
  pages: defineCollection({
    loader: glob({ base: './src/content/pages', pattern: '*.md' }),
    schema: pageSchema,
  }),
  blog: defineCollection({
    loader: glob({ base: './src/content/blog', pattern: '*.{md,mdx}' }),
    schema: pageSchema.extend({
      date: z.coerce.date(),
      excerpt: z.string(),
      tags: z.array(z.string()).default([]),
    }),
  }),
}
