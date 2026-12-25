import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import Hero from '@/components/Hero'
import ArticlesPreview from '@/components/ArticlesPreview'
import NewsletterForm from '@/components/NewsletterForm'
import { homeContent } from '@/content/pages/home'
import { uiSettings } from '@/content/site'
import { getLatestPosts } from '@/lib/posts'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'

interface HomePageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const content = homeContent[locale]

  return buildPageMetadata({
    locale,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/',
  })
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const content = homeContent[locale]
  const latestPosts = getLatestPosts(3)
  const tArticles = await getTranslations('articles')

  return (
    <>
      <Hero
        headline={content.hero.headline}
        text={content.hero.text}
        button={content.hero.button}
      />

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {content.cardOne.headline}
            </h2>
            <p className="mt-3 text-slate-600">{content.cardOne.text}</p>
            <ul className="mt-5 flex flex-wrap gap-3">
              {content.cardOne.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {link.label} &rarr;
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {content.cardTwo.headline}
            </h2>
            <p className="mt-3 text-slate-600">{content.cardTwo.text}</p>
            <NewsletterForm submitLabel={content.cardTwo.subscribeLabel} />
          </div>
        </div>
      </section>

      <ArticlesPreview
        locale={locale}
        posts={latestPosts}
        heading={tArticles('heading')}
        linkLabel={uiSettings[locale].articlePreviewLink}
      />
    </>
  )
}
