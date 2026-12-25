import { Nav } from 'craft-ds/ds'
import { Link } from '@/i18n/navigation'
import BrandLogo from '@/components/BrandLogo'

const LINKS = [
  { href: '/about', label: 'About' },
  { href: '/products', label: 'Victoria Analytica' },
  { href: '/blog', label: 'Journal' },
] as const

export default function ShowcaseNav() {
  return (
    <Nav
      className="border-b border-wheat bg-smoke"
      containerClassName="flex h-[84px] max-w-[1440px] items-center justify-between gap-6 px-6 py-0 sm:px-10"
    >
      <Link href="/" aria-label="Itraws home" className="shrink-0">
        <BrandLogo height={26} />
      </Link>
      <ul className="hidden items-center gap-[42px] text-base leading-[1.4] tracking-[-0.02em] text-ink md:flex">
        {LINKS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="transition-colors hover:text-peru">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" locale="fr" className="type-label text-ink transition-colors hover:text-peru">
        Français ↗
      </Link>
    </Nav>
  )
}
