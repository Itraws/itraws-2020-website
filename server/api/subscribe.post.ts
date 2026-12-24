interface SubscribePayload {
  name?: string
  email?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default defineEventHandler(async (event) => {
  const body = await readBody<SubscribePayload>(event)
  const name = body?.name?.trim() ?? ''
  const email = body?.email?.trim() ?? ''

  if (!name) {
    throw createError({ statusCode: 400, statusMessage: 'Name is required' })
  }
  if (!EMAIL_PATTERN.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'A valid email is required' })
  }

  const config = useRuntimeConfig(event)

  if (!config.resendApiKey || !config.newsletterTo) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Newsletter signup is not configured',
    })
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.newsletterFrom,
      to: [config.newsletterTo],
      subject: `Newsletter subscription: ${name}`,
      text: `New newsletter subscription\n\nName: ${name}\nEmail: ${email}`,
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw createError({
      statusCode: 502,
      statusMessage: `Newsletter provider error${detail ? `: ${detail}` : ''}`,
    })
  }

  return { ok: true }
})
