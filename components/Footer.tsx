import { Container } from 'craft-ds/ds'
import { Link } from '@/i18n/navigation'
import { navigation, socialLinks, uiSettings } from '@/content/site'
import type { Locale } from '@/content/types'

export default function Footer({ locale }: { locale: Locale }) {
  const secondary = navigation[locale].secondary
  const visibleSocials = socialLinks.filter((social) => social.display)

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <Container className="p-0 px-5 py-10 sm:p-0 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="text-base font-bold tracking-tight text-slate-900">
            Itraws
          </Link>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
            {visibleSocials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900"
                >
                  {social.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 text-sm text-slate-500">
          {uiSettings[locale].copyright}
          {secondary.map((item) => (
            <span key={item.href}>
              {' / '}
              <Link href={item.href} className="underline underline-offset-2 hover:text-slate-800">
                {item.label}
              </Link>
            </span>
          ))}
        </p>
      </Container>
    </footer>
  )
}
