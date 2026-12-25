import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import PageContainer from '@/components/PageContainer'
import EditorialIllustration from '@/components/EditorialIllustration'
import PostCard from '@/components/PostCard'
import Markdown from '@/components/Markdown'
import type { Locale } from '@/content/types'
import { authorInitials, formatPostDate } from '@/lib/format'
import { lookupOwn } from '@/lib/lookup'
import { LOCALES, resolveLocale } from '@/lib/locale'
import { getPreviewState } from '@/lib/preview-server'
import { absoluteLocalizedUrl, buildPageMetadata } from '@/lib/seo'
import { buildShareLinks } from '@/lib/share'
import { getCaller } from '@/trpc/server'

interface BlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const caller = await getCaller()
  const preview = await getPreviewState()
  const previewToken = preview.previewToken
  const noindex = preview.isPreview || preview.expired
  const [articlePage, settings, alternates] = await Promise.all([
    caller.content.getArticleBySlug({ locale, slug, previewToken }),
    caller.content.getSiteSettings({ locale, previewToken }),
    caller.content.getArticleAlternates({ locale, slug, previewToken }),
  ])
  const post = articlePage?.article

  if (!post) {
    return {
      title: `Page not found - ${settings.meta.title}`,
      ...(noindex ? { robots: { index: false, follow: false } } : {}),
    }
  }

  const alternatePaths: Partial<Record<Locale, string>> = {}
  for (const code of LOCALES) {
    const alternateSlug = alternates[code]
    if (alternateSlug) alternatePaths[code] = `/blog/${alternateSlug}`
  }

  return buildPageMetadata({
    locale,
    site: settings.meta,
    title: `${post.title} - ${settings.meta.title}`,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: 'article',
    publishedTime: post.date,
    authors: post.authors.map((author) => author.name),
    tags: post.tags.map((tag) => tag.name),
    alternatePaths,
    noindex,
  })
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const caller = await getCaller()
  const preview = await getPreviewState()
  const previewToken = preview.previewToken
  const [articlePage, content, blogLabels] = await Promise.all([
    caller.content.getArticleBySlug({ locale, slug, previewToken }),
    caller.content.getBlogPostPage({ locale, previewToken }),
    caller.content.getBlogPage({ locale, previewToken }),
  ])
  if (!articlePage) notFound()

  const post = articlePage.article
  const relatedPosts = articlePage.related
  const labelFor = (name: string) => lookupOwn(blogLabels.categoryLabels, name) ?? name
  const categoryLine = post.tags.map((tag) => labelFor(tag.name)).join('  /  ')

  const dateLabel = formatPostDate(post.date, locale)
  const postUrl = absoluteLocalizedUrl(locale, `/blog/${post.slug}`)
  const shareLinks = buildShareLinks(content.shareChannels, {
    url: postUrl,
    title: post.title,
    description: post.excerpt,
  })

  return (
    <>
      <article className="contents">
        <section className="bg-smoke pt-10 pb-12 lg:pt-[44px] lg:pb-[48px]">
          <PageContainer wide className="flex flex-col gap-[28px]">
            <Link
              href="/blog"
              className="-my-2 flex items-center gap-[11px] self-start py-2 font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase transition-colors hover:text-ink"
            >
              <span aria-hidden="true" className="h-[2px] w-[22px] shrink-0 bg-tomato" />
              <span className="text-trim">{content.breadcrumb}</span>
            </Link>

            <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[872fr_720fr] lg:items-center lg:gap-[40px]">
              <div className="flex min-w-0 flex-col items-start gap-[19px] lg:pr-[6px]">
                <p className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] whitespace-pre text-saddle-brown uppercase">
                  {categoryLine}
                </p>
                <h1 className="font-display text-[36px] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[48px] xl:text-[64px] xl:leading-[64px]">
                  {post.title}
                </h1>
                <p className="font-sans text-[20px] leading-[1.33] tracking-[-0.01em] text-grey sm:text-[24px] sm:leading-[32px]">
                  {post.excerpt}
                </p>
              </div>

              <div className="w-full min-w-0 overflow-hidden rounded-[14px]">
                <EditorialIllustration alt={content.illustrationAlt} />
              </div>
            </div>
          </PageContainer>
        </section>

        <section className="bg-smoke pb-16 lg:pb-[72px]">
          <PageContainer wide className="flex flex-col gap-8 lg:gap-[51px]">
            <div aria-hidden="true" className="h-px w-full bg-wheat" />

            <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-[75px]">
              <aside className="flex w-full flex-col gap-[24px] lg:w-[285px] lg:shrink-0">
                <div className="flex flex-col items-start gap-[9px]">
                  <p className="type-label text-saddle-brown">{content.publishedLabel}</p>
                  <p className="font-sans text-[14px] leading-[1.4] font-bold tracking-[-0.02em] text-ink">
                    <time dateTime={post.date}>{dateLabel}</time>
                  </p>
                </div>

                <div aria-hidden="true" className="h-px w-full bg-wheat" />

                {post.authors.length > 0 ? (
                  <div className="flex flex-col items-start gap-[12px]">
                    <p className="type-label text-saddle-brown">{content.authorLabel}</p>
                    <ul className="flex flex-col gap-3">
                      {post.authors.map((author) => (
                        <li key={author.id} className="flex items-center gap-[11px]">
                          <span
                            aria-hidden="true"
                            className="flex size-[38px] shrink-0 items-center justify-center rounded-[19px] bg-ink font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-smoke uppercase"
                          >
                            {authorInitials(author.name)}
                          </span>
                          <span className="font-sans text-[14px] leading-[1.4] font-bold tracking-[-0.02em] text-ink">
                            {author.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div aria-hidden="true" className="h-px w-full bg-wheat" />

                <div className="flex flex-col items-start gap-[13px]">
                  <p className="type-label text-saddle-brown">{content.shareLabel}</p>
                  <ul className="flex flex-wrap items-start gap-[7px]">
                    {shareLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-[32px] items-center justify-center rounded bg-white px-[9px] font-sans text-[16px] leading-[1.4] tracking-[-0.02em] text-saddle-brown transition-colors hover:bg-smoke"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>

              <div className="w-full min-w-0 max-w-[720px]">
                <Markdown source={post.body} className="prose-journal" />
              </div>
            </div>
          </PageContainer>
        </section>
      </article>

      <section className="bg-smoke pb-14 lg:pb-[66px]">
        <PageContainer wide className="flex flex-col gap-[27px]">
          <div aria-hidden="true" className="h-px w-full bg-wheat" />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-[28px] leading-[1.05] tracking-[-0.02em] text-ink capitalize sm:text-[38px] xl:text-[48px] xl:leading-[53px]">
              {content.relatedHeading}
            </h2>
            <Link
              href="/blog"
              className="-my-2 text-trim self-start py-2 font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase transition-colors hover:text-ink sm:self-auto"
            >
              {content.viewAllLabel}
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {relatedPosts.map((related) => (
              <PostCard
                key={related.slug}
                post={related}
                locale={locale}
                categoryLabels={blogLabels.categoryLabels}
                readPostLabel={blogLabels.archive.readPostLabel}
              />
            ))}
          </div>
        </PageContainer>
      </section>
    </>
  )
}
