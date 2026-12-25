import { useTranslations } from 'next-intl'

export default function NotFound() {
  const t = useTranslations('notFound')

  return (
    <section className="mx-auto max-w-5xl px-5 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold tracking-wide text-sky-700 uppercase">{t('code')}</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">{t('headline')}</h1>
      <p className="mt-4 text-slate-600">{t('message')}</p>
    </section>
  )
}
