import { Link } from '@/i18n/navigation'
import BrandLogo from '@/components/BrandLogo'
import PageContainer from '@/components/PageContainer'
import { visibleSocials } from '@/lib/social-links'
import type { SiteFooterContent } from '@/content/types'

interface FooterProps {
  footer: SiteFooterContent
}

export default function Footer({ footer }: FooterProps) {
  const content = footer

  return (
    <footer className="bg-ink text-white">
      <PageContainer className="flex flex-col gap-[34px] py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-start gap-[18px]">
            <BrandLogo variant="light" height={32.22} />
            <p className="type-body text-wheat">{content.tagline}</p>
          </div>

          <p className="font-display text-[32px] leading-[0.95] tracking-[-0.02em] text-white capitalize sm:text-[40px] xl:text-[48px]">
            {content.slogan}
          </p>

          <div className="flex flex-col items-start gap-[11px]">
            <p className="type-label text-wheat">{content.findLabel}</p>
            <ul className="flex items-start gap-[22px] font-sans text-[16px] leading-[1.4] tracking-[-0.02em] text-white">
              {visibleSocials(content.socials).map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-trim -my-2 block py-2 transition-colors hover:text-wheat"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div aria-hidden="true" className="h-px w-full bg-grey" />

        <div className="flex flex-col gap-2 font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-wheat uppercase sm:flex-row sm:items-center sm:justify-between">
          <p className="text-trim">{content.copyright}</p>
          <Link
            href={content.privacyLink.href}
            className="text-trim -my-2 self-start py-2 transition-colors hover:text-white sm:self-auto"
          >
            {content.privacyLink.label}
          </Link>
        </div>
      </PageContainer>
    </footer>
  )
}
