'use client'

import { useId, useState } from 'react'
import { useTranslations } from 'next-intl'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface NewsletterFormProps {
  submitLabel?: string
}

export default function NewsletterForm({ submitLabel }: NewsletterFormProps) {
  const t = useTranslations('newsletter')
  const id = useId()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      setStatus('error')
      setError(t('invalidName'))
      return
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus('error')
      setError(t('invalidEmail'))
      return
    }

    setStatus('submitting')
    setError('')

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          website,
        }),
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        error?: string
        message?: string
      } | null

      if (!response.ok || !data?.ok) {
        setStatus('error')
        setError(data?.error ?? data?.message ?? t('error'))
        return
      }

      setStatus('success')
      setError('')
      setName('')
      setEmail('')
      setWebsite('')
    } catch {
      setStatus('error')
      setError(t('error'))
    }
  }

  const message = status === 'success' ? t('success') : status === 'error' ? error : ''

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="sr-only">
            {t('nameLabel')}
          </label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('namePlaceholder')}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="sr-only">
            {t('emailLabel')}
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t('emailPlaceholder')}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>{t('honeypotLabel')}</label>
        <input
          id={`${id}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="rounded bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'submitting' ? t('submitting') : (submitLabel ?? t('submit'))}
        </button>
        <p
          role={status === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={status === 'error' ? 'text-sm text-red-700' : 'text-sm text-emerald-700'}
        >
          {message}
        </p>
      </div>
    </form>
  )
}
