import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { formatPostDate } from '@/lib/format'
import { lookupOwn } from '@/lib/lookup'
import type { BlogPageContent, BlogPostSummary, Locale } from '@/content/types'

interface PostCardProps {
  post: BlogPostSummary
  locale: Locale
  categoryLabels: BlogPageContent['categoryLabels']
  readPostLabel: string
}

export default function PostCard({ post, locale, categoryLabels, readPostLabel }: PostCardProps) {
  const href = `/blog/${post.slug}`
  const labelFor = (name: string) => lookupOwn(categoryLabels, name) ?? name
  const primaryTag = post.tags[0]
  const secondaryTag = post.tags[1]

  return (
    <article className="flex h-full flex-col gap-[13px] rounded-[10px] border border-wheat bg-white px-[25px] py-[23px] md:min-h-[190px] 2xl:h-[190px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-[10px]">
          {primaryTag ? (
            <span className="text-trim rounded-[4px] bg-smoke px-[9px] py-[4px] font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown">
              {labelFor(primaryTag.name)}
            </span>
          ) : null}
          {secondaryTag ? (
            <span className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-grey">
              {labelFor(secondaryTag.name)}
            </span>
          ) : null}
        </div>
        <time
          dateTime={post.date}
          className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-grey uppercase"
        >
          {formatPostDate(post.date, locale)}
        </time>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 max-w-[545px] flex-col gap-[8px]">
          <h3 className="font-sans text-[24px] leading-[1.16] font-bold tracking-[-0.02em] text-ink sm:text-[28px] xl:text-[32px]">
            <Link href={href} className="transition-colors hover:text-peru">
              {post.title}
            </Link>
          </h3>
          <p className="type-body max-w-[540px] text-grey">{post.excerpt}</p>
        </div>
        <Link
          href={href}
          aria-label={`${readPostLabel}: ${post.title}`}
          className="flex size-[40px] shrink-0 items-center justify-center rounded border border-tan bg-white text-tan transition-colors hover:bg-smoke hover:text-ink"
        >
          <ArrowUpRight aria-hidden="true" className="size-5" />
        </Link>
      </div>
    </article>
  )
}
