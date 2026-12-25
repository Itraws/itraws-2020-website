import { NextResponse } from 'next/server'
import { checkRateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DEFAULT_FROM = 'Itraws <onboarding@resend.dev>'
const PROVIDER_ERROR_MESSAGE = 'Newsletter signup failed. Please try again later.'

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status })
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: Request): Promise<NextResponse> {
  const raw = await request.json().catch(() => null)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return jsonResponse({ ok: false, error: 'Invalid request body' }, 400)
  }

  const payload = raw as Record<string, unknown>
  const website = asTrimmedString(payload.website)

  // Honeypot: silently accept bot submissions without sending email.
  if (website.length > 0) {
    return jsonResponse({ ok: true })
  }

  const rateLimit = checkRateLimit(`subscribe:${getClientIp(request)}`)
  if (!rateLimit.allowed) {
    const response = jsonResponse(
      { ok: false, error: 'Too many requests. Please try again later.' },
      429,
    )
    response.headers.set('Retry-After', String(rateLimit.retryAfterSeconds))
    return response
  }

  const name = asTrimmedString(payload.name)
  const email = asTrimmedString(payload.email)

  if (!name) {
    return jsonResponse({ ok: false, error: 'Name is required' }, 400)
  }
  if (!EMAIL_PATTERN.test(email)) {
    return jsonResponse({ ok: false, error: 'A valid email is required' }, 400)
  }

  const apiKey = process.env.RESEND_API_KEY
  const destination = process.env.NEWSLETTER_TO
  const from = process.env.NEWSLETTER_FROM || DEFAULT_FROM

  if (!apiKey || !destination) {
    return jsonResponse({ ok: false, error: 'Newsletter signup is not configured' }, 503)
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [destination],
        subject: `Newsletter subscription: ${name}`,
        text: `New newsletter subscription\n\nName: ${name}\nEmail: ${email}`,
      }),
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      console.error(`Newsletter provider error (${response.status}): ${detail}`)
      return jsonResponse({ ok: false, error: PROVIDER_ERROR_MESSAGE }, 502)
    }
  } catch (error) {
    console.error('Newsletter provider request failed', error)
    return jsonResponse({ ok: false, error: PROVIDER_ERROR_MESSAGE }, 502)
  }

  return jsonResponse({ ok: true })
}
