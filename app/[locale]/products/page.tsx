import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import Hero from '@/components/Hero'
import ProductGrid from '@/components/ProductGrid'
import { productsContent } from '@/content/pages/products'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'

interface ProductsPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const content = productsContent[locale]

  return buildPageMetadata({
    locale,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/products',
  })
}

export default async function ProductsPage({ params }: ProductsPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const content = productsContent[locale]

  return (
    <>
      <Hero headline={content.hero.headline} text={content.hero.text} />
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
        <ProductGrid products={content.products} />
      </section>
    </>
  )
}
