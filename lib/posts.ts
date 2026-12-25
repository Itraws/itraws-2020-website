import matter from 'gray-matter'
import { z } from 'zod'
import type { BlogAuthor, BlogPost, BlogTag } from '@/content/types'
import { slugify } from './slugify'

export { slugify }

// Front-matter parsing is kept for bootstrap tooling that migrates the legacy
// Markdown files under content/blog into Strapi. Runtime pages load posts from
// the CMS through lib/strapi.

const tagSchema = z.union([
  z
    .string()
    .trim()
    .min(1)
    .transform((name): BlogTag => ({ name, slug: slugify(name) })),
  z
    .object({
      name: z.string().trim().min(1),
      slug: z.string().trim().min(1).optional(),
    })
    .transform(({ name, slug }): BlogTag => ({ name, slug: slug ?? slugify(name) })),
])

const authorSchema = z.union([
  z
    .string()
    .trim()
    .min(1)
    .transform((name): BlogAuthor => ({ id: slugify(name), name })),
  z
    .object({
      id: z.string().trim().min(1).optional(),
      name: z.string().trim().min(1),
    })
    .transform(({ id, name }): BlogAuthor => ({ id: id ?? slugify(name), name })),
])

const dateSchema = z
  .union([z.string().trim().min(1), z.date()])
  .transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value))
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Date must be a valid date',
  })

export const frontMatterSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  excerpt: z.string().trim().min(1, 'Excerpt is required'),
  date: dateSchema,
  featured: z.boolean().optional().default(false),
  feature_image: z.string().trim().optional().default(''),
  tags: z.array(tagSchema).optional().default([]),
  authors: z.array(authorSchema).optional().default([]),
})

export function parsePost(raw: string, slug: string): BlogPost {
  const { data, content } = matter(raw)
  const parsed = frontMatterSchema.parse(data)

  return {
    slug,
    documentId: slug,
    locale: 'en',
    title: parsed.title,
    excerpt: parsed.excerpt,
    date: parsed.date,
    featured: parsed.featured,
    featureImage: parsed.feature_image,
    tags: parsed.tags,
    authors: parsed.authors,
    body: content.trim(),
  }
}
