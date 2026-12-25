import type { BlogPostSummary, PostFilters } from '@/content/types'
import { lookupOwn } from '@/lib/lookup'

export const ALL_CATEGORY = 'All'

export function matchesPost(post: BlogPostSummary, filters: PostFilters = {}): boolean {
  const search = (filters.search ?? '').trim().toLowerCase()
  const category = (filters.category ?? '').trim().toLowerCase()

  const matchesSearch =
    search.length === 0 ||
    post.title.toLowerCase().includes(search) ||
    post.excerpt.toLowerCase().includes(search) ||
    post.tags.some((tag) => {
      const canonicalName = tag.canonicalName ?? ''
      const nameLabel = lookupOwn(filters.tagLabels, tag.name)
      const canonicalLabel = canonicalName ? lookupOwn(filters.tagLabels, canonicalName) : undefined
      return (
        tag.name.toLowerCase().includes(search) ||
        tag.slug.toLowerCase().includes(search) ||
        canonicalName.toLowerCase().includes(search) ||
        (nameLabel !== undefined && nameLabel.toLowerCase().includes(search)) ||
        (canonicalLabel !== undefined && canonicalLabel.toLowerCase().includes(search))
      )
    })

  const firstTag = post.tags[0]
  const firstCategoryLabels = firstTag
    ? [
        firstTag.name,
        firstTag.canonicalName,
        lookupOwn(filters.tagLabels, firstTag.name),
        firstTag.canonicalName ? lookupOwn(filters.tagLabels, firstTag.canonicalName) : undefined,
      ]
        .filter((value): value is string => Boolean(value))
        .map((value) => value.toLowerCase())
    : []
  const matchesCategory =
    category.length === 0 ||
    category === ALL_CATEGORY.toLowerCase() ||
    firstCategoryLabels.includes(category)

  return matchesSearch && matchesCategory
}

export function filterPostsList<T extends BlogPostSummary>(
  posts: T[],
  filters: PostFilters = {},
): T[] {
  return posts.filter((post) => matchesPost(post, filters))
}
