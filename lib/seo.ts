import type { Metadata } from 'next'
import type { Locale, SiteMetaSettings, SocialLink } from '@/content/types'
import { DEFAULT_LOCALE, LOCALES } from './locale'
import { visibleSocials } from './social-links'

export const SITE_URL = 'https://www.itraws.com'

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

export function buildOgImage(site: SiteMetaSettings) {
  if (!site.metaImage) return null
  return {
    url: absoluteUrl(site.metaImage),
    width: site.metaImageWidth,
    height: site.metaImageHeight,
    alt: site.title,
  }
}

export function buildSiteJsonLd(
  locale: Locale,
  meta: SiteMetaSettings,
  socialLinks: readonly SocialLink[],
) {
  const organizationId = `${SITE_URL}/#organization`
  const websiteId = `${SITE_URL}/#website`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: meta.title,
        url: SITE_URL,
        logo: absoluteUrl('/brand/logo-default.svg'),
        sameAs: visibleSocials(socialLinks).map((social) => social.url),
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: meta.title,
        url: SITE_URL,
        inLanguage: locale === 'fr' ? 'fr-FR' : 'en-US',
        publisher: { '@id': organizationId },
      },
    ],
  }
}

interface PageMetadataOptions {
  locale: Locale
  site: SiteMetaSettings
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  publishedTime?: string
  authors?: string[]
  tags?: string[]
  alternatePaths?: Partial<Record<Locale, string>>
  noindex?: boolean
}

export function buildPageMetadata({
  locale,
  site,
  title,
  description,
  path,
  type = 'website',
  publishedTime,
  authors,
  tags,
  alternatePaths,
  noindex = false,
}: PageMetadataOptions): Metadata {
  const canonical = absoluteLocalizedUrl(locale, path)
  const languagePaths: Partial<Record<Locale, string>> = alternatePaths
    ? { ...alternatePaths, [locale]: path }
    : Object.fromEntries(LOCALES.map((code) => [code, path]))
  const languages: Record<string, string> = {}
  for (const code of LOCALES) {
    const localized = languagePaths[code]
    if (localized) languages[code] = absoluteLocalizedUrl(code, localized)
  }
  const image = buildOgImage(site)

  const openGraph: Metadata['openGraph'] =
    type === 'article'
      ? {
          type: 'article',
          siteName: site.title,
          title,
          description,
          url: canonical,
          locale: locale === 'fr' ? 'fr_FR' : 'en_US',
          ...(image ? { images: [image] } : {}),
          publishedTime,
          authors,
          tags,
        }
      : {
          type: 'website',
          siteName: site.title,
          title,
          description,
          url: canonical,
          locale: locale === 'fr' ? 'fr_FR' : 'en_US',
          ...(image ? { images: [image] } : {}),
        }

  return {
    title: { absolute: title },
    description,
    keywords: site.keywords,
    authors: [{ name: site.author }],
    alternates: {
      canonical,
      languages,
    },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      site: '@itraws',
      creator: '@itraws',
      title,
      description,
      ...(image ? { images: [image.url] } : {}),
    },
    robots: { index: !noindex, follow: !noindex },
  }
}
