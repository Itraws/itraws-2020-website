import { Container } from 'craft-ds/ds'
import { Link } from '@/i18n/navigation'
import BrandLogo from '@/components/BrandLogo'

const SOCIAL_LINKS = [
  { href: 'https://linkedin.com/company/itraws', label: 'LinkedIn' },
  { href: 'https://github.com/itraws', label: 'GitHub' },
] as const

export default function ShowcaseFooter() {
  return (
    <footer className="bg-ink text-white">
      <Container className="max-w-[var(--container-page)] p-0 px-6 py-12 sm:p-0 sm:px-10 sm:py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-[18px]">
            <BrandLogo variant="light" height={32} />
            <p className="type-body text-wheat">Software and business tools for Africa.</p>
          </div>
          <p className="font-display text-footer text-white capitalize">Rise Higher.</p>
          <div className="flex flex-col gap-[11px]">
            <p className="type-label text-wheat">Find Itraws</p>
            <div className="flex gap-[22px] text-body">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="-my-2 block py-2 transition-colors hover:text-wheat"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="my-8 h-px w-full bg-grey" />
        <div className="type-label flex flex-col gap-2 text-wheat sm:flex-row sm:items-center sm:justify-between">
          <p>© Itraws. All rights reserved.</p>
          <Link
            href="/privacy"
            className="text-trim -my-2 self-start py-2 transition-colors hover:text-white sm:self-auto"
          >
            Privacy policy ↗
          </Link>
        </div>
      </Container>
    </footer>
  )
}
