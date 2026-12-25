import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Main } from 'craft-ds/ds'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { DEFAULT_LOCALE, isLocale } from '@/lib/locale'
import { SITE_URL, absoluteUrl } from '@/lib/seo'
import { getCaller } from '@/trpc/server'
import type { Locale, SiteMetaSettings, SocialLink } from '@/content/types'

export const dynamic = 'force-dynamic'

function buildJsonLd(locale: Locale, meta: SiteMetaSettings, socialLinks: SocialLink[]) {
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
        sameAs: socialLinks.filter((social) => social.display).map((social) => social.url),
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const caller = await getCaller()
  const settings = await caller.content.getSiteSettings({ locale })
  const meta = settings.meta
  const image = {
    url: absoluteUrl(meta.metaImage),
    width: meta.metaImageWidth,
    height: meta.metaImageHeight,
    alt: meta.title,
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${meta.title} - ${meta.slogan}`,
      template: `%s - ${meta.title}`,
    },
    description: meta.description,
    keywords: meta.keywords,
    authors: [{ name: meta.author }],
    icons: {
      icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
    },
    openGraph: {
      type: 'website',
      siteName: meta.title,
      title: `${meta.title} - ${meta.slogan}`,
      description: meta.description,
      url: SITE_URL,
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@itraws',
      creator: '@itraws',
      title: `${meta.title} - ${meta.slogan}`,
      description: meta.description,
      images: [absoluteUrl(meta.metaImage)],
    },
    robots: { index: true, follow: true },
  }
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()

  setRequestLocale(rawLocale)
  const caller = await getCaller()
  const settings = await caller.content.getSiteSettings({ locale: rawLocale })
  const jsonLd = buildJsonLd(rawLocale, settings.meta, settings.socialLinks)

  return (
    <>
      <div className="flex min-h-screen flex-col gap-4 bg-smoke">
        <Header navigation={settings.navigation.main} languageLabel={settings.languageLabel} />
        <Main id="main-content" className="flex flex-1 flex-col gap-4">
          {children}
        </Main>
        <Footer footer={settings.footer} />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  )
}
