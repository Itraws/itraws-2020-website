import { Link } from '@/i18n/navigation'
import { formatPostDate } from '@/lib/format'
import type { BlogPostSummary, Locale } from '@/content/types'

interface BlogCardProps {
  post: BlogPostSummary
  locale: Locale
  readMoreLabel?: string
}

export default function BlogCard({ post, locale, readMoreLabel }: BlogCardProps) {
  const href = `/blog/${post.slug}`

  return (
    <article className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-sky-700 uppercase">
        {post.tags.slice(0, 2).map((tag) => (
          <span key={tag.slug} className="rounded bg-sky-50 px-2 py-1">
            {tag.name}
          </span>
        ))}
      </div>
      <h3 className="mt-3 text-lg font-semibold text-slate-900">
        <Link href={href} className="hover:underline">
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm text-slate-600">{post.excerpt}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
        <Link
          href={href}
          aria-label={readMoreLabel ? `${readMoreLabel}: ${post.title}` : post.title}
          className="rounded border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-100"
        >
          &rarr;
        </Link>
      </div>
    </article>
  )
}
