import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import BlogArchive from '@/components/BlogArchive'
import { siteSettings } from '@/content/site'
import { formatPostDate } from '@/lib/format'
import { getAllPosts, getBlogCategories, getFeaturedPost } from '@/lib/posts'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'

interface BlogPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)

  return buildPageMetadata({
    locale,
    title: `Blog - ${siteSettings[locale].title}`,
    description: siteSettings[locale].description,
    path: '/blog',
  })
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const posts = getAllPosts()
  const featured = getFeaturedPost()
  const categories = getBlogCategories()
  const t = await getTranslations('blog')

  return (
    <>
      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-6 sm:py-20">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            {t('title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">{t('introduction')}</p>

          {featured ? (
            <div className="mt-10 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-wide text-sky-700 uppercase">
                {t('featured')}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                <Link href={`/blog/${featured.slug}`} className="hover:underline">
                  {featured.title}
                </Link>
              </h2>
              <p className="mt-3 max-w-3xl text-slate-600">{featured.excerpt}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <time dateTime={featured.date}>{formatPostDate(featured.date, locale)}</time>
                <Link
                  href={`/blog/${featured.slug}`}
                  className="font-semibold text-sky-700 hover:text-sky-900 hover:underline"
                >
                  {t('readPost')} &rarr;
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <BlogArchive posts={posts} categories={categories} />
    </>
  )
}
