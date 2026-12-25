'use client'

import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Menu, X } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import BrandLogo from '@/components/BrandLogo'
import { languageLabel, navigation } from '@/content/site'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/locale'
import { cn } from '@/lib/utils'
import type { Locale } from '@/content/types'

export default function Header() {
  const locale = useLocale() as Locale
  const t = useTranslations('nav')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const items = navigation[locale].main
  const otherLocale: Locale = LOCALES.find((item) => item !== locale) ?? DEFAULT_LOCALE
  const isHome = pathname === '/'
  const activeHref = items.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  )?.href

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-40 bg-smoke">
      <div className="mx-auto flex h-[84px] w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 2xl:px-0">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="relative flex shrink-0 items-center"
        >
          <BrandLogo height={26.25} />
          {isHome ? (
            <span
              aria-hidden="true"
              className="absolute top-full left-0 mt-[7px] h-[3px] w-[145px] bg-ink"
            />
          ) : null}
        </Link>

        <nav
          aria-label={t('primaryLabel')}
          className="hidden items-center gap-6 md:flex lg:gap-[42px]"
        >
          {items.map((item) => {
            const active = item.href === activeHref
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'font-sans text-[16px] leading-[1.4] tracking-[-0.02em] whitespace-nowrap text-ink transition-colors hover:text-peru',
                  active && 'font-bold underline decoration-2 underline-offset-[3px]',
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={pathname}
            locale={otherLocale}
            aria-label={t('languageSwitchLabel')}
            className="flex items-center gap-[12px] font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase transition-colors hover:text-ink sm:min-w-[174px] sm:justify-end"
          >
            <span>{languageLabel[locale]}</span>
            <span aria-hidden="true" className="text-[16px] leading-none">
              ↗
            </span>
          </Link>
          <button
            type="button"
            className="inline-flex size-[40px] shrink-0 items-center justify-center rounded border border-tan bg-white text-ink transition-colors hover:bg-smoke md:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? t('close') : t('menu')}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-navigation"
          aria-label={t('mobileLabel')}
          className="border-t border-wheat bg-smoke px-5 py-3 sm:px-8 md:hidden"
        >
          <ul className="flex flex-col">
            {items.map((item) => {
              const active = item.href === activeHref
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-[48px] items-center border-b border-wheat/60 font-sans text-[18px] leading-[1.4] tracking-[-0.02em] text-ink',
                      active && 'font-bold underline decoration-2 underline-offset-[3px]',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      ) : null}

      <div aria-hidden="true" className="h-px w-full bg-wheat" />
    </header>
  )
}
