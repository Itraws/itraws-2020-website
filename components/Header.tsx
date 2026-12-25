'use client'

import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocale, useTranslations } from 'next-intl'
import { Menu, X } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import BrandLogo from '@/components/BrandLogo'
import {
  blogArticleSlug,
  languageSwitchPath,
  matchingInitialAlternates,
  type ArticleAlternatesSeed,
} from '@/lib/language-switch'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/locale'
import { useTRPC } from '@/trpc/client'
import { cn } from '@/lib/utils'
import type { Locale, NavigationItem } from '@/content/types'

interface HeaderProps {
  navigation: NavigationItem[]
  languageLabel: string
  initialArticleAlternates?: ArticleAlternatesSeed
  preview?: boolean
}

export default function Header({
  navigation,
  languageLabel,
  initialArticleAlternates,
  preview = false,
}: HeaderProps) {
  const locale = useLocale() as Locale
  const t = useTranslations('nav')
  const pathname = usePathname()
  const articleSlug = blogArticleSlug(pathname)
  const trpc = useTRPC()
  const initialAlternates = matchingInitialAlternates(initialArticleAlternates, locale, articleSlug)
  const alternatesQuery = useQuery({
    ...trpc.content.getArticleAlternates.queryOptions({ locale, slug: articleSlug ?? '' }),
    enabled: articleSlug !== null && !preview,
    ...(initialAlternates ? { initialData: initialAlternates } : {}),
  })
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const mobileNavRef = useRef<HTMLElement>(null)
  const restoreFocusRef = useRef(false)

  const items = navigation
  const otherLocale: Locale = LOCALES.find((item) => item !== locale) ?? DEFAULT_LOCALE
  const languageSwitchHref = languageSwitchPath(pathname, otherLocale, alternatesQuery.data)
  const isHome = pathname === '/'
  const activeHref = items.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  )?.href

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 48rem)')
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false)
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => {
    if (!open) {
      if (restoreFocusRef.current) {
        restoreFocusRef.current = false
        toggleRef.current?.focus()
      }
      return
    }

    mobileNavRef.current?.querySelector<HTMLElement>('a[href]')?.focus()

    const getFocusable = () => {
      const scope = headerRef.current
      if (!scope) return []
      return Array.from(
        scope.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter(
        (element) =>
          element.tabIndex >= 0 &&
          element.getAttribute('aria-hidden') !== 'true' &&
          element.getClientRects().length > 0,
      )
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        restoreFocusRef.current = true
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return

      const focusable = getFocusable()
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      const insideHeader = headerRef.current?.contains(active)

      if (event.shiftKey && (active === first || !insideHeader)) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && (active === last || !insideHeader)) {
        event.preventDefault()
        first?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header ref={headerRef} className="sticky top-0 z-40 bg-smoke">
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
                  'text-trim py-2 font-sans text-[16px] leading-[1.4] tracking-[-0.02em] whitespace-nowrap text-ink transition-colors hover:text-peru',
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
            href={languageSwitchHref}
            locale={otherLocale}
            aria-label={t('languageSwitchLabel')}
            className="flex min-h-[44px] items-center gap-[12px] font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase transition-colors hover:text-ink sm:min-w-[174px] sm:justify-end"
          >
            <span className="text-trim">{languageLabel}</span>
            <span aria-hidden="true" className="text-trim text-[16px] leading-none">
              ↗
            </span>
          </Link>
          <button
            ref={toggleRef}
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
          ref={mobileNavRef}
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
