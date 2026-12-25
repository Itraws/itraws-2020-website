import type { Locale } from '@/content/types'

const ARTICLE_PATH = /^\/blog\/([^/]+)$/

export function blogArticleSlug(pathname: string): string | null {
  const match = ARTICLE_PATH.exec(pathname)
  if (!match) return null
  const slug = match[1] ?? ''
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

export function languageSwitchPath(
  pathname: string,
  targetLocale: Locale,
  alternateSlugs: Partial<Record<Locale, string>> | undefined,
): string {
  if (blogArticleSlug(pathname) === null) return pathname
  const slug = alternateSlugs?.[targetLocale]
  return slug ? `/blog/${slug}` : '/blog'
}
