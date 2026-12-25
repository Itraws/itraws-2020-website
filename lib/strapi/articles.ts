import type { BlogPost, BlogPostSummary, BlogTag } from '@/content/types'
import { ALL_CATEGORY } from '@/lib/post-filter'

export const PREFERRED_CATEGORIES: readonly string[] = [
  'Podcast',
  'Blog post',
  'Publication',
  'News',
  'Open source',
]

// Format tags describe the kind of entry, not its topic, so they should not
// drive related-post similarity on their own.
export const FORMAT_TAG_SLUGS: Record<string, true> = { 'blog-post': true, news: true }

function isFormatTagSlug(slug: string): boolean {
  return Object.hasOwn(FORMAT_TAG_SLUGS, slug)
}

export function sortPosts<T extends BlogPostSummary>(posts: readonly T[]): T[] {
  return [...posts].sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date) || a.slug.localeCompare(b.slug),
  )
}

export function toPostSummary(post: BlogPost): BlogPostSummary {
  const { body: _body, ...summary } = post
  return summary
}

function categoryKeyForTag(tag: BlogTag | undefined): string {
  return (tag?.canonicalName ?? tag?.name ?? '').trim()
}

export function getBlogCategories(posts: readonly BlogPostSummary[]): string[] {
  const firstTags = new Set(
    posts.map((post) => categoryKeyForTag(post.tags[0])).filter((name) => name.length > 0),
  )

  const ordered = PREFERRED_CATEGORIES.filter((name) => firstTags.has(name))
  const extra = [...firstTags]
    .filter((name) => !PREFERRED_CATEGORIES.includes(name))
    .sort((a, b) => a.localeCompare(b))

  return [ALL_CATEGORY, ...ordered, ...extra]
}

export function getFeaturedPost(posts: readonly BlogPostSummary[]): BlogPostSummary | null {
  return sortPosts(posts).find((post) => post.featured) ?? null
}

export function getRelatedPosts<T extends BlogPostSummary>(
  posts: readonly T[],
  slug: string,
  limit = 3,
): T[] {
  const all = sortPosts(posts)
  const current = all.find((post) => post.slug === slug)
  if (!current) return all.slice(0, Math.max(0, limit))

  const currentTagSlugs = new Set(
    current.tags.map((tag) => tag.slug).filter((tagSlug) => !isFormatTagSlug(tagSlug)),
  )
  const currentFirstTag = current.tags.find((tag) => !isFormatTagSlug(tag.slug))?.slug

  const score = (post: T): number => {
    const candidateFirstTag = post.tags.find((tag) => !isFormatTagSlug(tag.slug))?.slug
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
