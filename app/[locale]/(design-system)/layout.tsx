import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Main } from 'craft-ds/ds'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { footerContent, languageLabel, navigation } from '@/content/site'
import { isLocale } from '@/lib/locale'

// The design-system showcase is intentionally independent of Strapi so it
// keeps rendering when the CMS is not configured.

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

  return (
    <div className="flex min-h-screen flex-col gap-4 bg-smoke">
      <Header navigation={navigation[locale].main} languageLabel={languageLabel[locale]} />
      <Main id="main-content" className="flex flex-1 flex-col gap-4">
        {children}
      </Main>
      <Footer footer={footerContent[locale]} />
    </div>
  )
}
