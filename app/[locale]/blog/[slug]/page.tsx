import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import Markdown from '@/components/Markdown'
import ArticlesPreview from '@/components/ArticlesPreview'
import { siteSettings, uiSettings } from '@/content/site'
import { authorInitials, formatPostDate } from '@/lib/format'
import { LOCALES, resolveLocale } from '@/lib/locale'
import { getAllPosts, getPostBySlug, getRelatedPosts } from '@/lib/posts'
import { absoluteLocalizedUrl, buildPageMetadata } from '@/lib/seo'

interface BlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>
}

export function generateStaticParams() {
  const posts = getAllPosts()
  return LOCALES.flatMap((locale) => posts.map((post) => ({ locale, slug: post.slug })))
}

export const dynamicParams = false

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const post = getPostBySlug(slug)

  if (!post) {
    return {
      title: `Page not found - ${siteSettings[locale].title}`,
    }
  }

  return buildPageMetadata({
    locale,
    title: `${post.title} - ${siteSettings[locale].title}`,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: 'article',
    publishedTime: post.date,
    authors: post.authors.map((author) => author.name),
    tags: post.tags.map((tag) => tag.name),
  })
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const post = getPostBySlug(slug)
  if (!post) notFound()

  const relatedPosts = getRelatedPosts(slug, 3)
  const tBlog = await getTranslations('blog')
  const tArticles = await getTranslations('articles')

  const postUrl = absoluteLocalizedUrl(locale, `/blog/${post.slug}`)
  const encodedUrl = encodeURIComponent(postUrl)
  const encodedTitle = encodeURIComponent(post.title)
  const encodedDescription = encodeURIComponent(post.excerpt)

  const shareLinks = [
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      name: 'Twitter',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}&hashtags=itraws`,
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodedTitle}&summary=${encodedDescription}`,
    },
  ]

  return (
    <>
      <article>
        <header className="border-b border-slate-100 bg-slate-50">
          <div className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
              <Link href="/blog" className="hover:text-slate-900 hover:underline">
                {tBlog('breadcrumb')}
              </Link>
              <span aria-hidden="true"> / </span>
              <span>{post.title}</span>
            </nav>

            <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-slate-600">{post.excerpt}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
              {post.tags.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <li
                      key={tag.slug}
                      className="rounded bg-sky-50 px-2 py-1 text-xs font-semibold tracking-wide text-sky-700 uppercase"
                    >
                      {tag.name}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              {post.authors.length > 0 ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {post.authors.length > 1 ? tBlog('authors') : tBlog('author')}
                  </span>
                  <ul className="flex flex-wrap items-center gap-3">
                    {post.authors.map((author) => (
                      <li
                        key={author.id}
                        className="flex items-center gap-2 text-sm text-slate-700"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700"
                        >
                          {authorInitials(author.name)}
                        </span>
                        <span>{author.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {tBlog('share')}
                </span>
                {shareLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
          <Markdown source={post.body} />
        </div>
      </article>

      <ArticlesPreview
        locale={locale}
        posts={relatedPosts}
        heading={tArticles('relatedHeading')}
        linkLabel={uiSettings[locale].articlePreviewLink}
      />
    </>
  )
}
