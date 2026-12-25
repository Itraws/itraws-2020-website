import { Link } from '@/i18n/navigation'
import BlogCard from '@/components/BlogCard'
import type { BlogPostSummary, Locale } from '@/content/types'

interface ArticlesPreviewProps {
  locale: Locale
  posts: BlogPostSummary[]
  heading: string
  linkLabel: string
}

export default function ArticlesPreview({
  locale,
  posts,
  heading,
  linkLabel,
}: ArticlesPreviewProps) {
  if (posts.length === 0) return null

  return (
    <section className="border-t border-slate-100">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{heading}</h2>
          <Link
            href="/blog"
            className="text-sm font-semibold text-sky-700 hover:text-sky-900 hover:underline"
          >
            {linkLabel} &rarr;
          </Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  )
}
