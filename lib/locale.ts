import { routing } from '@/i18n/routing'
import type { Locale } from '@/content/types'

export const LOCALES: readonly Locale[] = routing.locales
export const DEFAULT_LOCALE: Locale = routing.defaultLocale

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

export function resolveLocale(value: string): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE
}
