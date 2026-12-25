import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import '../globals.css'
import { root } from 'craft-ds/ds'
import { fontVariables } from '../fonts'
import { cn } from '@/lib/utils'
import { routing } from '@/i18n/routing'
import { isLocale } from '@/lib/locale'
import { TRPCReactProvider } from '@/trpc/client'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()

  setRequestLocale(rawLocale)
  const messages = await getMessages()

  return (
    <html lang={rawLocale} className={fontVariables}>
      <body className={cn(root, 'min-h-screen bg-background font-sans text-foreground')}>
        <NextIntlClientProvider messages={messages}>
          <TRPCReactProvider>{children}</TRPCReactProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
