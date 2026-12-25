import type { Metadata } from 'next'
import { SITE_URL, siteSettings } from '@/content/site'
import type { Locale } from '@/content/types'
import { DEFAULT_LOCALE, LOCALES } from './locale'

export { SITE_URL }

export function localizedPath(locale: Locale, path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (locale === DEFAULT_LOCALE) return normalized
  if (normalized === '/') return `/${locale}`
  return `/${locale}${normalized}`
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString()
}

export function absoluteLocalizedUrl(locale: Locale, path: string): string {
  return absoluteUrl(localizedPath(locale, path))
}

interface PageMetadataOptions {
  locale: Locale
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  publishedTime?: string
  authors?: string[]
  tags?: string[]
}

export function buildPageMetadata({
  locale,
  title,
  description,
  path,
  type = 'website',
  publishedTime,
  authors,
  tags,
}: PageMetadataOptions): Metadata {
  const meta = siteSettings[locale]
  const canonical = absoluteLocalizedUrl(locale, path)
  const image = {
    url: absoluteUrl(meta.metaImage),
    width: meta.metaImageWidth,
    height: meta.metaImageHeight,
    alt: meta.title,
  }

  const openGraph: Metadata['openGraph'] =
    type === 'article'
      ? {
          type: 'article',
          siteName: meta.title,
          title,
          description,
          url: canonical,
          locale: locale === 'fr' ? 'fr_FR' : 'en_US',
          images: [image],
          publishedTime,
          authors,
          tags,
        }
      : {
          type: 'website',
          siteName: meta.title,
          title,
          description,
          url: canonical,
          locale: locale === 'fr' ? 'fr_FR' : 'en_US',
          images: [image],
        }

  return {
    title: { absolute: title },
    description,
    keywords: meta.keywords,
    authors: [{ name: meta.author }],
    alternates: {
      canonical,
      languages: Object.fromEntries(
        LOCALES.map((code) => [code, absoluteLocalizedUrl(code, path)]),
      ),
    },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      site: '@itraws',
      creator: '@itraws',
      title,
      description,
      images: [absoluteUrl(meta.metaImage)],
    },
    robots: { index: true, follow: true },
  }
}
