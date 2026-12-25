import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import PageContainer from '@/components/PageContainer'
import EditorialIllustration from '@/components/EditorialIllustration'
import BlogArchive from '@/components/BlogArchive'
import { Button } from '@/components/ui/button'
import { formatPostDate } from '@/lib/format'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'
import { HydrateClient, getCaller, prefetch, trpc } from '@/trpc/server'

export const dynamic = 'force-dynamic'

interface BlogPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const caller = await getCaller()
  const [settings, content] = await Promise.all([
    caller.content.getSiteSettings({ locale }),
    caller.content.getBlogPage({ locale }),
  ])

  return buildPageMetadata({
    locale,
    site: settings.meta,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/blog',
  })
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  void Promise.all([
    prefetch(trpc.content.getPosts.queryOptions({ locale })),
    prefetch(trpc.content.getFeaturedPost.queryOptions({ locale })),
    prefetch(trpc.content.getBlogPage.queryOptions({ locale })),
    prefetch(trpc.content.getBlogPostPage.queryOptions({ locale })),
  ]).catch(() => {})

  const caller = await getCaller()
  const [postsContent, featured, content, postContent] = await Promise.all([
    caller.content.getPosts({ locale }),
    caller.content.getFeaturedPost({ locale }),
    caller.content.getBlogPage({ locale }),
    caller.content.getBlogPostPage({ locale }),
  ])
  const posts = postsContent.posts
  const categories = postsContent.categories
  const featuredHref = featured ? `/blog/${featured.slug}` : '/blog'

  return (
    <HydrateClient>
      <section className="bg-smoke pt-10 pb-11 lg:pt-[52px] lg:pb-[44px]">
        <PageContainer className="flex flex-col gap-[9px]">
          <p className="flex items-center gap-[11px] font-mono text-[16px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
            <span aria-hidden="true" className="h-[2px] w-[22px] shrink-0 bg-tomato" />
            <span className="text-trim">{content.masthead.label}</span>
          </p>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="text-trim font-display text-[48px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[64px] md:text-[80px] xl:text-[96px]">
              {content.masthead.title}
            </h1>
            <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-grey sm:text-[24px] lg:w-[485px] lg:pb-[5px]">
              {content.masthead.introduction}
            </p>
          </div>
        </PageContainer>
      </section>

      {featured ? (
        <section className="bg-smoke">
          <PageContainer>
            <article className="flex flex-col overflow-hidden rounded-[14px] bg-ink lg:grid lg:min-h-[368px] lg:grid-cols-2">
              <div className="flex min-w-0 flex-col items-start gap-[19px] px-6 py-8 sm:px-[46px] lg:px-8 lg:pt-[37px] lg:pb-[32px] xl:px-[46px]">
                <div className="flex items-center gap-[12px]">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-tomato" />
                  <span className="type-label text-smoke">{content.featured.label}</span>
                  <span aria-hidden="true" className="type-label text-tan">
                    /
                  </span>
                  <time dateTime={featured.date} className="type-label text-tan">
                    {formatPostDate(featured.date, locale)}
                  </time>
                </div>
                <h2 className="font-display text-[30px] leading-[0.95] tracking-[-0.02em] text-smoke sm:text-[42px] xl:text-[56px] lg:max-w-[620px]">
                  <Link href={featuredHref} className="transition-colors hover:text-wheat">
                    {featured.title}
                  </Link>
                </h2>
                <p className="type-body max-w-[502px] text-smoke">{featured.excerpt}</p>
                <Button asChild variant="yellow">
                  <Link href={featuredHref}>{content.featured.actionLabel}</Link>
                </Button>
              </div>

              <div className="flex w-full items-center">
                <EditorialIllustration alt={postContent.illustrationAlt} />
              </div>
            </article>
          </PageContainer>
        </section>
      ) : null}

      <BlogArchive
        posts={posts}
        categories={categories}
        locale={locale}
        labels={content.archive}
        categoryLabels={content.categoryLabels}
      />
    </HydrateClient>
  )
}
