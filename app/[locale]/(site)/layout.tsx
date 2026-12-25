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
import { getPreviewState } from '@/lib/preview-server'
import { SITE_URL, buildOgImage, buildSiteJsonLd } from '@/lib/seo'
import { getCaller } from '@/trpc/server'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const caller = await getCaller()
  const preview = await getPreviewState()
  const settings = await caller.content.getSiteSettings({
    locale,
    previewToken: preview.previewToken,
  })
  const meta = settings.meta
  const image = buildOgImage(meta)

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
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      site: '@itraws',
      creator: '@itraws',
      title: `${meta.title} - ${meta.slogan}`,
      description: meta.description,
      ...(image ? { images: [image.url] } : {}),
    },
    robots: {
      index: !preview.isPreview && !preview.expired,
      follow: !preview.isPreview && !preview.expired,
    },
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
  const preview = await getPreviewState()
  const previewToken = preview.previewToken
  const [settings, initialArticleAlternates] = await Promise.all([
    caller.content.getSiteSettings({ locale: rawLocale, previewToken }),
    resolveArticleAlternates(requestHeaders.get('x-pathname'), rawLocale, (input) =>
      caller.content.getArticleAlternates({ ...input, previewToken }),
    ),
  ])
  const jsonLd = buildSiteJsonLd(rawLocale, settings.meta, settings.socialLinks)

  return (
    <>
      <div className="flex min-h-screen flex-col gap-4 bg-smoke">
        {preview.isPreview ? (
          <output className="block bg-ink px-4 py-2 text-center font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-smoke uppercase">
            {rawLocale === 'fr'
              ? 'Mode aperçu : contenu brouillon — ne pas partager ce lien.'
              : 'Preview mode: showing draft content — do not share this link.'}
          </output>
        ) : preview.expired ? (
          <output className="block bg-tomato px-4 py-2 text-center font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-white uppercase">
            {rawLocale === 'fr'
              ? 'Aperçu expiré. Relancez l’aperçu depuis Strapi pour voir le contenu brouillon.'
              : 'Preview expired. Reopen the preview from Strapi to see draft content.'}
          </output>
        ) : null}
        <Header
          navigation={settings.navigation.main}
          languageLabel={settings.languageLabel}
          initialArticleAlternates={initialArticleAlternates}
          preview={preview.isPreview}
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
