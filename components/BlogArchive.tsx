'use client'

import { useMemo, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import BlogCard from '@/components/BlogCard'
import { ALL_CATEGORY, filterPostsList } from '@/lib/post-filter'
import type { BlogPostSummary, Locale } from '@/content/types'

interface BlogArchiveProps {
  posts: BlogPostSummary[]
  categories: string[]
}

export default function BlogArchive({ posts, categories }: BlogArchiveProps) {
  const t = useTranslations('blog')
  const locale = useLocale() as Locale
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(ALL_CATEGORY)

  const filtered = useMemo(
    () => filterPostsList(posts, { search, category }),
    [posts, search, category],
  )

  return (
    <section className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Categories</legend>
          {categories.map((item) => {
            const active = item === category
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item)}
                className={
                  active
                    ? 'rounded-full bg-slate-900 px-3 py-1.5 text-sm font-medium text-white'
                    : 'rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100'
                }
              >
                {item}
              </button>
            )
          })}
        </fieldset>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full max-w-sm flex-col gap-1">
            <label htmlFor="blog-search" className="text-sm font-medium text-slate-700">
              {t('searchLabel')}
            </label>
            <input
              id="blog-search"
              name="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <p aria-live="polite" className="text-sm text-slate-600">
            {t('postCount', { count: filtered.length })}
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-600">
          {t('empty')}
        </p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filtered.map((post) => (
            <BlogCard key={post.slug} post={post} locale={locale} readMoreLabel={t('readPost')} />
          ))}
        </div>
      )}
    </section>
  )
}
