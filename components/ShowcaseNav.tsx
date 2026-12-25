import { Nav } from 'craft-ds/ds'
import { Link } from '@/i18n/navigation'
import BrandLogo from '@/components/BrandLogo'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/locale'
import type { Locale } from '@/content/types'

const LINKS = [
  { href: '/about', label: 'About' },
  { href: '/products', label: 'Products & Services' },
  { href: '/blog', label: 'Journal' },
] as const

export default function ShowcaseNav({ locale }: { locale: Locale }) {
  const otherLocale = LOCALES.find((item) => item !== locale) ?? DEFAULT_LOCALE
  const languageLabel = otherLocale === 'fr' ? 'Français' : 'English'

  return (
    <Nav
      className="border-b border-wheat bg-smoke"
      containerClassName="flex h-[84px] max-w-[var(--container-page)] items-center justify-between gap-6 px-6 py-0 sm:px-10"
    >
      <Link href="/" aria-label="Itraws home" className="shrink-0">
        <BrandLogo height={26} />
      </Link>
      <ul className="hidden items-center gap-[42px] text-body text-ink md:flex">
        {LINKS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="py-2 transition-colors hover:text-peru">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/design-system"
        locale={otherLocale}
        className="type-label flex min-h-[44px] items-center text-ink transition-colors hover:text-peru"
      >
        {languageLabel} ↗
      </Link>
    </Nav>
  )
}
