import { getRequestConfig } from 'next-intl/server'
import { isLocale } from '@/lib/locale'
import { routing } from './routing'
import en from './messages/en.json'
import fr from './messages/fr.json'

const messages = { en, fr }

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = requested && isLocale(requested) ? requested : routing.defaultLocale

  return {
    locale,
    messages: messages[locale],
  }
})
