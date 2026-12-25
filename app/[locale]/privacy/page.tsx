import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Hero from '@/components/Hero'
import Markdown from '@/components/Markdown'
import ArticlesPreview from '@/components/ArticlesPreview'
import { privacyContent } from '@/content/pages/privacy'
import { uiSettings } from '@/content/site'
import { getLatestPosts } from '@/lib/posts'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'

interface PrivacyPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const content = privacyContent[locale]

  return buildPageMetadata({
    locale,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/privacy',
  })
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const content = privacyContent[locale]
  const latestPosts = getLatestPosts(3)
  const tArticles = await getTranslations('articles')

  return (
    <>
      <Hero headline={content.hero.headline} text={content.hero.text} />

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
        <article>
          <Markdown source={content.markdown} />
        </article>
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
