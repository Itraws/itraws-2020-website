import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { z } from 'zod'
import type { BlogAuthor, BlogPost, BlogPostsPage, BlogTag, PostFilters } from '@/content/types'
import { ALL_CATEGORY, filterPostsList } from './post-filter'

export const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')
export const NUMBER_PER_PAGE = 6

const PREFERRED_CATEGORIES = ['Blog post', 'News', 'Publication', 'Open source', 'Podcast']

// Format tags describe the kind of entry, not its topic, so they should not
// drive related-post similarity on their own.
const FORMAT_TAG_SLUGS: Record<string, true> = { 'blog-post': true, news: true }

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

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

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return []

  const posts = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => {
      const slug = file.replace(/\.md$/, '')
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8')
      return parsePost(raw, slug)
    })

  return posts.sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date) || a.slug.localeCompare(b.slug),
  )
}

export function getPostBySlug(slug: string): BlogPost | null {
  return getAllPosts().find((post) => post.slug === slug) ?? null
}

export function getFeaturedPost(): BlogPost | undefined {
  return getAllPosts().find((post) => post.featured)
}

export function getLatestPosts(limit = 3): BlogPost[] {
  return getAllPosts().slice(0, Math.max(0, limit))
}

export function filterPosts(filters: PostFilters = {}): BlogPost[] {
  return filterPostsList(getAllPosts(), filters)
}

export function getBlogCategories(): string[] {
  const firstTags = new Set(
    getAllPosts()
      .map((post) => post.tags[0]?.name)
      .filter((name): name is string => Boolean(name)),
  )

  const ordered = PREFERRED_CATEGORIES.filter((name) => firstTags.has(name))
  const extra = [...firstTags]
    .filter((name) => !PREFERRED_CATEGORIES.includes(name))
    .sort((a, b) => a.localeCompare(b))

  return [ALL_CATEGORY, ...ordered, ...extra]
}

export function getRelatedPosts(slug: string, limit = 3): BlogPost[] {
  const all = getAllPosts()
  const current = all.find((post) => post.slug === slug)
  if (!current) return all.slice(0, Math.max(0, limit))

  const currentTagSlugs = new Set(
    current.tags.map((tag) => tag.slug).filter((slug) => !FORMAT_TAG_SLUGS[slug]),
  )
  const currentFirstTag = current.tags.find((tag) => !FORMAT_TAG_SLUGS[tag.slug])?.slug

  const score = (post: BlogPost): number => {
    const candidateFirstTag = post.tags.find((tag) => !FORMAT_TAG_SLUGS[tag.slug])?.slug
    const sameFirstTag = Boolean(currentFirstTag && candidateFirstTag === currentFirstTag)
    const sharesTag = post.tags.some((tag) => currentTagSlugs.has(tag.slug))
    return (sameFirstTag ? 2 : 0) + (sharesTag ? 1 : 0)
  }

  return all
    .filter((post) => post.slug !== slug)
    .sort(
      (a, b) =>
        score(b) - score(a) ||
        Date.parse(b.date) - Date.parse(a.date) ||
        a.slug.localeCompare(b.slug),
    )
    .slice(0, Math.max(0, limit))
}

export function getPosts(currentPage = 1, numberPerPage = NUMBER_PER_PAGE): BlogPostsPage {
  const all = getAllPosts()
  const total = all.length
  const perPage = Math.max(1, Math.floor(numberPerPage))
  const pages = Math.max(1, Math.ceil(total / perPage))
  const page = Math.min(Math.max(1, Math.floor(currentPage)), pages)
  const start = (page - 1) * perPage

  return {
    posts: all.slice(start, start + perPage),
    meta: {
      page,
      pages,
      total,
      next: page < pages ? page + 1 : null,
      prev: page > 1 ? page - 1 : null,
    },
  }
}
