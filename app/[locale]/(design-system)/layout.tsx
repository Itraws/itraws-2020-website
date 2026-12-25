import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Main } from 'craft-ds/ds'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { isLocale } from '@/lib/locale'
import type { Locale, NavigationItem, SiteFooterContent } from '@/content/types'

// The design-system showcase is intentionally independent of Strapi and of
// runtime content modules so it keeps rendering when the CMS is not configured.
const CHROME: Record<
  Locale,
  { navigation: NavigationItem[]; languageLabel: string; footer: SiteFooterContent }
> = {
  en: {
    navigation: [
      { label: 'About', href: '/about' },
      { label: 'Products & Services', href: '/products' },
      { label: 'Journal', href: '/blog' },
    ],
    languageLabel: 'FRANÇAIS',
    footer: {
      tagline: 'Software and business tools for Africa.',
      slogan: 'Rise Higher.',
      findLabel: 'FIND ITRAWS',
      socials: [
        { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
        { label: 'GitHub', href: 'https://github.com/itraws', display: true },
      ],
      copyright: '© Itraws. All rights reserved.',
      privacyLink: { label: 'Privacy policy ↗', href: '/privacy' },
    },
  },
  fr: {
    navigation: [
      { label: 'À propos', href: '/about' },
      { label: 'Produits et services', href: '/products' },
      { label: 'Journal', href: '/blog' },
    ],
    languageLabel: 'ENGLISH',
    footer: {
      tagline: 'Des outils logiciels et métier pour l’Afrique.',
      slogan: 'Viser plus haut.',
      findLabel: 'TROUVER ITRAWS',
      socials: [
        { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
        { label: 'GitHub', href: 'https://github.com/itraws', display: true },
      ],
      copyright: '© Itraws. Tous droits réservés.',
      privacyLink: { label: 'Politique de confidentialité ↗', href: '/privacy' },
    },
  },
}

export default async function DesignSystemLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  setRequestLocale(locale)
  const chrome = CHROME[locale]

  return (
    <div className="flex min-h-screen flex-col gap-4 bg-smoke">
      <Header navigation={chrome.navigation} languageLabel={chrome.languageLabel} />
      <Main id="main-content" className="flex flex-1 flex-col gap-4">
        {children}
      </Main>
      <Footer footer={chrome.footer} />
    </div>
  )
}
