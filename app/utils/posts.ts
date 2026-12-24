import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import type { MDCData, MDCRoot } from '@nuxtjs/mdc'

export interface BlogTag {
  name: string
  slug: string
}

export interface BlogAuthor {
  id: string
  name: string
}

export interface BlogPost {
  slug: string
  title: string
  excerpt: string
  created_at: string
  feature_image: string
  featured: boolean
  tags: BlogTag[]
  authors: BlogAuthor[]
  body: MDCRoot
  data: MDCData
}

export interface BlogPagination {
  page: number
  pages: number
  total: number
  next: number | null
  prev: number | null
}

const NUMBER_PER_PAGE = 6

const rawFiles = import.meta.glob('../../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const asString = (value: unknown, fallback = ''): string => {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return fallback
}

const getField = (data: MDCData, key: string): unknown =>
  (data as Record<string, unknown>)[key]

const normalizeTags = (tags: unknown): BlogTag[] => {
  if (!Array.isArray(tags)) return []
  const result: BlogTag[] = []
  for (const tag of tags) {
    if (typeof tag === 'string') {
      const name = tag
      if (name) result.push({ name, slug: slugify(name) })
      continue
    }
    if (tag && typeof tag === 'object' && !Array.isArray(tag)) {
      const record = tag as Record<string, unknown>
      const name = asString(record.name ?? record.title)
      if (name) {
        result.push({ name, slug: asString(record.slug, slugify(name)) })
      }
    }
  }
  return result
}

const normalizeAuthors = (authors: unknown): BlogAuthor[] => {
  if (!Array.isArray(authors)) return []
  const result: BlogAuthor[] = []
  for (const author of authors) {
    if (typeof author === 'string') {
      const name = author
      if (name) result.push({ id: slugify(name), name })
      continue
    }
    if (author && typeof author === 'object' && !Array.isArray(author)) {
      const record = author as Record<string, unknown>
      const name = asString(record.name)
      if (name) {
        result.push({ id: asString(record.id, slugify(name)), name })
      }
    }
  }
  return result
}

const parsePost = async ([path, raw]: [string, string]): Promise<BlogPost> => {
  const fileSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? ''
  const parsed = await parseMarkdown(raw, { highlight: false })
  const data = parsed.data
  const date = getField(data, 'date') ?? getField(data, 'created_at') ?? getField(data, 'published_at')

  return {
    slug: asString(getField(data, 'slug'), fileSlug),
    title: asString(getField(data, 'title')),
    excerpt: asString(getField(data, 'excerpt') ?? getField(data, 'description')),
    created_at: asString(date),
    feature_image: asString(getField(data, 'feature_image') ?? getField(data, 'image')),
    featured: Boolean(getField(data, 'featured')),
    tags: normalizeTags(getField(data, 'tags')),
    authors: normalizeAuthors(getField(data, 'authors')),
    body: parsed.body,
    data,
  }
}

let postsPromise: Promise<BlogPost[]> | undefined

export const getAllPosts = async (): Promise<BlogPost[]> => {
  if (!postsPromise) {
    postsPromise = Promise.all(
      Object.entries(rawFiles).map((entry) => parsePost(entry))
    ).then((posts) =>
      posts.sort(
        (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
      )
    )
  }
  return postsPromise
}

export const getPosts = async (
  currentPage = 1,
  numberPerPage = NUMBER_PER_PAGE
): Promise<{ posts: BlogPost[]; meta: BlogPagination }> => {
  const all = await getAllPosts()
  const total = all.length
  const pages = Math.max(1, Math.ceil(total / numberPerPage))
  const page = Math.min(Math.max(1, currentPage), pages)
  const start = (page - 1) * numberPerPage

  return {
    posts: all.slice(start, start + numberPerPage),
    meta: {
      page,
      pages,
      total,
      next: page < pages ? page + 1 : null,
      prev: page > 1 ? page - 1 : null,
    },
  }
}

export const getFeaturedPost = async (): Promise<BlogPost[]> => {
  const all = await getAllPosts()
  return all.filter((post) => post.featured)
}

export const getLatestPosts = async (n: number | string): Promise<BlogPost[]> => {
  const all = await getAllPosts()
  return all.slice(0, Number(n))
}

export const getSinglePost = async (postSlug: string): Promise<BlogPost> => {
  const all = await getAllPosts()
  const post = all.find((item) => item.slug === postSlug)
  if (!post) {
    throw new Error(`Post not found: ${postSlug}`)
  }
  return post
}

export const getPostCardColor = (post: BlogPost): string => {
  const slug = post.tags[0]?.slug
  if (slug === 'publication') return 'blue'
  if (slug === 'open-source') return 'black'
  return 'white'
}

export const getPostIcon = (post: BlogPost): string => {
  const slug = post.tags[0]?.slug
  if (slug === 'publication') return 'file-alt'
  if (slug === 'open-source') return 'file-code'
  if (slug === 'podcast') return 'podcast'
  return 'newspaper'
}
