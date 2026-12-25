'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { navigation } from '@/content/site'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/locale'
import type { Locale } from '@/content/types'

export default function Header() {
  const locale = useLocale() as Locale
  const t = useTranslations('nav')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const items = navigation[locale].main
  const otherLocale: Locale = LOCALES.find((item) => item !== locale) ?? DEFAULT_LOCALE
  const closeMenu = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <Link
          href="/"
          onClick={closeMenu}
          className="text-lg font-bold tracking-tight text-slate-900"
        >
          Itraws
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={pathname}
            locale={otherLocale}
            className="ml-2 rounded border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            {t('language')}
          </Link>
        </nav>

        <button
          type="button"
          className="rounded border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 sm:hidden"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {t('menu')}
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-slate-200 px-5 py-3 sm:hidden"
        >
          <ul className="flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={closeMenu}
                  className="block rounded px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={pathname}
                locale={otherLocale}
                onClick={closeMenu}
                className="block rounded px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {t('language')}
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
