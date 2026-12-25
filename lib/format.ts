import type { Locale } from '@/content/types'
import { DEFAULT_LOCALE } from './locale'

export function formatPostDate(
  value: string | number | Date | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const formatted = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)

  return formatted.replace(/\./g, '')
}

export function authorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  const first = parts[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1] ?? '') : ''
  if (!last) return first.charAt(0).toUpperCase()
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
}
