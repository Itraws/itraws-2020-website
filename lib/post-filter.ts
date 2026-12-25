import type { BlogPostSummary, PostFilters } from '@/content/types'

export const ALL_CATEGORY = 'All'

export function matchesPost(post: BlogPostSummary, filters: PostFilters = {}): boolean {
  const search = (filters.search ?? '').trim().toLowerCase()
  const category = (filters.category ?? '').trim().toLowerCase()

  const matchesSearch =
    search.length === 0 ||
    post.title.toLowerCase().includes(search) ||
    post.excerpt.toLowerCase().includes(search) ||
    post.tags.some((tag) => {
      const label = filters.tagLabels?.[tag.name]
      return (
        tag.name.toLowerCase().includes(search) ||
        tag.slug.toLowerCase().includes(search) ||
        (label !== undefined && label.toLowerCase().includes(search))
      )
    })

  const firstTag = (post.tags[0]?.name ?? '').toLowerCase()
  const matchesCategory =
    category.length === 0 || category === ALL_CATEGORY.toLowerCase() || firstTag === category

  return matchesSearch && matchesCategory
}

export function filterPostsList<T extends BlogPostSummary>(
  posts: T[],
  filters: PostFilters = {},
): T[] {
  return posts.filter((post) => matchesPost(post, filters))
}
