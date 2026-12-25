import type { Locale } from '@/content/types'
import { LOCALES } from '@/lib/locale'

const ARTICLE_PATH = /^\/blog\/([^/]+)$/

export interface ArticleAlternatesSeed {
  locale: Locale
  slug: string
  alternates: Partial<Record<Locale, string>>
}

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

export function articleSlugFromPath(pathname: string | null | undefined): string | null {
  if (!pathname) return null
  let normalized = pathname
  for (const locale of LOCALES) {
    if (normalized === `/${locale}`) {
      normalized = '/'
      break
    }
    if (normalized.startsWith(`/${locale}/`)) {
      normalized = normalized.slice(locale.length + 1)
      break
    }
  }
  return blogArticleSlug(normalized)
}

export async function resolveArticleAlternates(
  pathname: string | null | undefined,
  locale: Locale,
  loadAlternates: (query: {
    locale: Locale
    slug: string
  }) => Promise<Partial<Record<Locale, string>>>,
): Promise<ArticleAlternatesSeed | undefined> {
  const slug = articleSlugFromPath(pathname)
  if (!slug) return undefined
  return { locale, slug, alternates: await loadAlternates({ locale, slug }) }
}

export function matchingInitialAlternates(
  seed: ArticleAlternatesSeed | undefined,
  locale: Locale,
  slug: string | null,
): Partial<Record<Locale, string>> | undefined {
  if (slug === null || !seed) return undefined
  return seed.locale === locale && seed.slug === slug ? seed.alternates : undefined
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
