import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Hero from '@/components/Hero'
import ProductGrid from '@/components/ProductGrid'
import ArticlesPreview from '@/components/ArticlesPreview'
import { aboutContent } from '@/content/pages/about'
import { productsContent } from '@/content/pages/products'
import { uiSettings } from '@/content/site'
import { getLatestPosts } from '@/lib/posts'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'

interface AboutPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const content = aboutContent[locale]

  return buildPageMetadata({
    locale,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/about',
  })
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const content = aboutContent[locale]
  const products = productsContent[locale]
  const latestPosts = getLatestPosts(3)
  const tArticles = await getTranslations('articles')

  return (
    <>
      <Hero headline={content.hero.headline} text={content.hero.text} />

      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-5xl space-y-10 px-5 py-12 sm:px-6 sm:py-16">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {content.sectionOne.headline}
            </h2>
            <p className="mt-3 max-w-3xl text-lg text-slate-600">{content.sectionOne.paragraph}</p>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {content.sectionTwo.headline}
            </h2>
            <p className="mt-3 max-w-3xl text-lg text-slate-600">{content.sectionTwo.paragraph}</p>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {content.sectionThree.headline}
            </h2>
            <p className="mt-3 max-w-3xl text-lg text-slate-600">{content.mission.paragraph}</p>
            <p className="mt-3 max-w-3xl text-lg text-slate-600">
              {content.sectionThree.paragraph}
            </p>
            <ul className="mt-4 list-disc space-y-1 pl-6 text-slate-600">
              {content.sectionThree.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            {products.hero.headline}
          </h2>
          <p className="mt-3 text-lg text-slate-600">{products.hero.text}</p>
        </div>
        <div className="mt-8">
          <ProductGrid products={products.products} />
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
