import { cookies, draftMode } from 'next/headers'
import {
  PREVIEW_TOKEN_COOKIE,
  previewCookieOptions,
  validatePreviewTarget,
  type PreviewCookieOptions,
} from '@/lib/preview'
import { createPreviewToken, secretsMatch } from '@/lib/preview-token'

export const dynamic = 'force-dynamic'

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

export interface PreviewDraftController {
  readonly isEnabled: boolean
  enable(): void
  disable(): void
}

export interface PreviewRouteDeps {
  draft: PreviewDraftController
  setCookie: (name: string, value: string, options: PreviewCookieOptions) => void
  deleteCookie: (name: string) => void
  secret?: string
  now?: () => number
  secure?: boolean
  production?: boolean
}

function textResponse(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}

function redirectResponse(location: string): Response {
  return new Response(null, {
    status: 307,
    headers: {
      Location: location,
      ...NO_STORE_HEADERS,
    },
  })
}

export async function handlePreviewRequest(
  request: Request,
  deps: PreviewRouteDeps,
): Promise<Response> {
  const requestUrl = new URL(request.url)
  const searchParams = requestUrl.searchParams
  const expectedSecret = (deps.secret ?? process.env.PREVIEW_SECRET ?? '').trim()
  if (!expectedSecret) {
    return textResponse(503, 'Preview is not configured')
  }

  const providedSecret = searchParams.get('secret')
  if (!secretsMatch(providedSecret, expectedSecret)) {
    return textResponse(401, 'Invalid preview secret')
  }

  const rawStatus = searchParams.get('status') ?? 'draft'
  if (rawStatus !== 'draft' && rawStatus !== 'published') {
    return textResponse(400, 'Invalid preview status')
  }

  const target = validatePreviewTarget(searchParams.get('url'), searchParams.get('locale'))
  if (!target) {
    return textResponse(400, 'Invalid preview path')
  }

  if (rawStatus === 'published') {
    deps.draft.disable()
    deps.deleteCookie(PREVIEW_TOKEN_COOKIE)
    return redirectResponse(target.path)
  }

  const token = createPreviewToken({
    secret: expectedSecret,
    now: deps.now?.(),
  })
  if (!token) {
    return textResponse(503, 'Preview is not configured')
  }

  deps.draft.enable()
  const secure = deps.secure ?? requestUrl.protocol === 'https:'
  const production = deps.production ?? process.env.NODE_ENV === 'production'
  deps.setCookie(PREVIEW_TOKEN_COOKIE, token, previewCookieOptions(secure, production))
  return redirectResponse(target.path)
}

export async function GET(request: Request): Promise<Response> {
  const draft = await draftMode()
  const cookieStore = await cookies()
  const secure = new URL(request.url).protocol === 'https:'
  return handlePreviewRequest(request, {
    draft,
    setCookie: (name, value, options) => cookieStore.set(name, value, options),
    deleteCookie: (name) =>
      cookieStore.set(name, '', {
        ...previewCookieOptions(secure),
        maxAge: 0,
      }),
  })
}
