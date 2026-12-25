import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Main } from 'craft-ds/ds'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { resolveArticleAlternates } from '@/lib/language-switch'
import { DEFAULT_LOCALE, isLocale } from '@/lib/locale'
import { SITE_URL, absoluteUrl, buildSiteJsonLd } from '@/lib/seo'
import { getCaller } from '@/trpc/server'

export const dynamic = 'force-dynamic'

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
  const requestHeaders = await headers()
  const caller = await getCaller()
  const [settings, initialArticleAlternates] = await Promise.all([
    caller.content.getSiteSettings({ locale: rawLocale }),
    resolveArticleAlternates(requestHeaders.get('x-pathname'), rawLocale, (input) =>
      caller.content.getArticleAlternates(input),
    ),
  ])
  const jsonLd = buildSiteJsonLd(rawLocale, settings.meta, settings.socialLinks)

  return (
    <>
      <div className="flex min-h-screen flex-col gap-4 bg-smoke">
        <Header
          navigation={settings.navigation.main}
          languageLabel={settings.languageLabel}
          initialArticleAlternates={initialArticleAlternates}
        />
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
