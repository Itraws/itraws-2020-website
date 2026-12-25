import { describe, expect, test } from 'bun:test'
import type { SiteMetaSettings, SocialLink } from '../content/types'
import {
  SITE_URL,
  absoluteLocalizedUrl,
  absoluteUrl,
  buildPageMetadata,
  buildSiteJsonLd,
  localizedPath,
} from '../lib/seo'

const site: SiteMetaSettings = {
  title: 'Itraws',
  slogan: 'Software and business tools for Africa.',
  description: 'Itraws develops and markets software and business tools that help Africa succeed.',
  keywords: 'software, data, business tools, Africa',
  author: 'Itraws',
  metaImage: 'https://strapi.example.test/uploads/og-image.png',
  metaImageWidth: 2039,
  metaImageHeight: 1115,
}

describe('URL helpers', () => {
  test('localizedPath prefixes non-default locales only', () => {
    expect(localizedPath('en', '/about')).toBe('/about')
    expect(localizedPath('fr', '/about')).toBe('/fr/about')
    expect(localizedPath('fr', '/')).toBe('/fr')
  })

  test('absoluteUrl keeps absolute URLs unchanged and resolves relative paths', () => {
    expect(absoluteUrl(site.metaImage)).toBe(site.metaImage)
    expect(absoluteUrl('/images/og-image.png')).toBe(`${SITE_URL}/images/og-image.png`)
    expect(absoluteLocalizedUrl('fr', '/blog')).toBe(`${SITE_URL}/fr/blog`)
  })
})

describe('buildPageMetadata', () => {
  test('uses Strapi-backed site metadata and keeps remote metaImage URLs absolute', () => {
    const metadata = buildPageMetadata({
      locale: 'en',
      site,
      title: 'Home',
      description: 'Home description',
      path: '/',
    })

    expect(metadata.title).toEqual({ absolute: 'Home' })
    expect(metadata.description).toBe('Home description')
    expect(metadata.keywords).toBe(site.keywords)
    expect(metadata.authors).toEqual([{ name: 'Itraws' }])
    expect(metadata.alternates).toEqual({
      canonical: `${SITE_URL}/`,
      languages: {
        en: `${SITE_URL}/`,
        fr: `${SITE_URL}/fr`,
      },
    })
    expect(metadata.openGraph?.images).toEqual([
      {
        url: site.metaImage,
        width: 2039,
        height: 1115,
        alt: 'Itraws',
      },
    ])
    expect(metadata.twitter).toMatchObject({
      card: 'summary_large_image',
      title: 'Home',
      description: 'Home description',
      images: [site.metaImage],
    })
  })

  test('omits image metadata when the site setting has no metaImage', () => {
    const metadata = buildPageMetadata({
      locale: 'en',
      site: { ...site, metaImage: '', metaImageWidth: 0, metaImageHeight: 0 },
      title: 'Home',
      description: 'Home description',
      path: '/',
    })

    expect(metadata.openGraph?.images).toBeUndefined()
    expect(metadata.twitter).toEqual({
      card: 'summary_large_image',
      site: '@itraws',
      creator: '@itraws',
      title: 'Home',
      description: 'Home description',
    })
  })

  test('builds article metadata with canonical FR URL, authors, tags and published time', () => {
    const metadata = buildPageMetadata({
      locale: 'fr',
      site,
      title: 'Article title - Itraws',
      description: 'Article excerpt',
      path: '/blog/sample-post',
      type: 'article',
      publishedTime: '2020-06-18',
      authors: ['Carlo Moleka Sambea'],
      tags: ['Blog post', 'News'],
    })

    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/fr/blog/sample-post`)
    expect(metadata.alternates?.languages).toEqual({
      en: `${SITE_URL}/blog/sample-post`,
      fr: `${SITE_URL}/fr/blog/sample-post`,
    })
    expect(metadata.openGraph).toEqual({
      type: 'article',
      siteName: 'Itraws',
      title: 'Article title - Itraws',
      description: 'Article excerpt',
      url: `${SITE_URL}/fr/blog/sample-post`,
      locale: 'fr_FR',
      images: [
        {
          url: site.metaImage,
          width: 2039,
          height: 1115,
          alt: 'Itraws',
        },
      ],
      publishedTime: '2020-06-18',
      authors: ['Carlo Moleka Sambea'],
      tags: ['Blog post', 'News'],
    })
  })

  test('article alternates use each counterpart locale slug', () => {
    const metadata = buildPageMetadata({
      locale: 'fr',
      site,
      title: 'Article title - Itraws',
      description: 'Article excerpt',
      path: '/blog/article-fr',
      type: 'article',
      alternatePaths: { en: '/blog/article-en', fr: '/blog/article-fr' },
    })

    expect(metadata.alternates).toEqual({
      canonical: `${SITE_URL}/fr/blog/article-fr`,
      languages: {
        en: `${SITE_URL}/blog/article-en`,
        fr: `${SITE_URL}/fr/blog/article-fr`,
      },
    })
  })

  test('article alternates omit locales without a counterpart', () => {
    const metadata = buildPageMetadata({
      locale: 'fr',
      site,
      title: 'Article title - Itraws',
      description: 'Article excerpt',
      path: '/blog/article-fr',
      type: 'article',
      alternatePaths: { fr: '/blog/article-fr' },
    })

    expect(metadata.alternates).toEqual({
      canonical: `${SITE_URL}/fr/blog/article-fr`,
      languages: {
        fr: `${SITE_URL}/fr/blog/article-fr`,
      },
    })
  })

  test('always includes the current locale path when alternatePaths is partial', () => {
    const metadata = buildPageMetadata({
      locale: 'en',
      site,
      title: 'Article title - Itraws',
      description: 'Article excerpt',
      path: '/blog/article-en',
      type: 'article',
      alternatePaths: { fr: '/blog/article-fr' },
    })

    expect(metadata.alternates?.languages).toEqual({
      en: `${SITE_URL}/blog/article-en`,
      fr: `${SITE_URL}/fr/blog/article-fr`,
    })
  })
})

describe('buildSiteJsonLd', () => {
  const socialLinks: SocialLink[] = [
    { name: 'Twitter', url: 'https://twitter.com/itraws', display: true },
    { name: 'Facebook', url: 'https://facebook.com/itraws', display: false },
    { name: 'Youtube', url: 'https://youtube.com/@itraws', display: true },
  ]

  test('emits only displayed social links in Organization sameAs', () => {
    const jsonLd = buildSiteJsonLd('en', site, socialLinks)
    const organization = jsonLd['@graph'].find((node) => node['@type'] === 'Organization')

    expect(organization?.sameAs).toEqual([
      'https://twitter.com/itraws',
      'https://youtube.com/@itraws',
    ])
  })

  test('keeps website language and publisher linked to the organization', () => {
    const jsonLd = buildSiteJsonLd('fr', site, socialLinks)
    const website = jsonLd['@graph'].find((node) => node['@type'] === 'WebSite')

    expect(website?.inLanguage).toBe('fr-FR')
    expect(website?.publisher).toEqual({ '@id': `${SITE_URL}/#organization` })
  })
})
