import { Link } from '@/i18n/navigation'
import type { HeroContent } from '@/content/types'

export default function Hero({ headline, text, button }: HeroContent) {
  return (
    <section className="border-b border-slate-100 bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-6 sm:py-24">
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {headline}
        </h1>
        {text ? <p className="mt-5 max-w-2xl text-lg text-slate-600">{text}</p> : null}
        {button ? (
          <Link
            href={button.href}
            className="mt-8 inline-flex rounded bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800"
          >
            {button.label}
          </Link>
        ) : null}
      </div>
    </section>
  )
}
