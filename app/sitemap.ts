import type { MetadataRoute } from 'next'
import { LOCALES } from '@/lib/locale'
import { getAllPosts } from '@/lib/posts'
import { SITE_URL, localizedPath } from '@/lib/seo'

const STATIC_PATHS = ['/', '/about', '/privacy', '/products', '/blog'] as const

function urlFor(path: string): string {
  return new URL(path, SITE_URL).toString()
}

export function buildSitemap(): MetadataRoute.Sitemap {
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

  for (const post of getAllPosts()) {
    for (const locale of LOCALES) {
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

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap()
}
