import type { MetadataRoute } from 'next'
import type { Locale } from '@/content/types'
import { LOCALES } from '@/lib/locale'
import { SITE_URL, localizedPath } from '@/lib/seo'

const STATIC_PATHS = ['/', '/about', '/privacy', '/products', '/blog'] as const

export interface SitemapPost {
  slug: string
  date: string
}

function urlFor(path: string): string {
  return new URL(path, SITE_URL).toString()
}

export function buildSitemapEntries(
  postsByLocale: Partial<Record<Locale, readonly SitemapPost[]>>,
): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []

  for (const path of STATIC_PATHS) {
    for (const locale of LOCALES) {
      entries.push({
        url: urlFor(localizedPath(locale, path)),
        changeFrequency: 'monthly',
        priority: path === '/' ? 1 : 0.8,
      })
    }
  }

  for (const locale of LOCALES) {
    const seen = new Set<string>()
    for (const post of postsByLocale[locale] ?? []) {
      if (!post.slug || seen.has(post.slug)) continue
      seen.add(post.slug)
      entries.push({
        url: urlFor(localizedPath(locale, `/blog/${post.slug}`)),
        lastModified: post.date,
        changeFrequency: 'yearly',
        priority: 0.6,
      })
    }
  }

  return entries
}
