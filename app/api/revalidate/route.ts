import { revalidateTag } from 'next/cache'
import { secretsMatch } from '@/lib/preview-token'

export const dynamic = 'force-dynamic'

const REVALIDATE_TAG = 'strapi'
const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

export interface RevalidateRouteDeps {
  secret?: string
  revalidateTag: (tag: string, profile: { expire: number }) => void
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS })
}

export async function handleRevalidateRequest(
  request: Request,
  deps: RevalidateRouteDeps,
): Promise<Response> {
  const expectedSecret = (deps.secret ?? process.env.REVALIDATE_SECRET ?? '').trim()
  if (!expectedSecret) {
    return jsonResponse({ revalidated: false, error: 'Revalidation is not configured' }, 503)
  }

  const requestUrl = new URL(request.url)
  const providedSecret =
    request.headers.get('x-webhook-secret')?.trim() || requestUrl.searchParams.get('secret')
  if (!secretsMatch(providedSecret, expectedSecret)) {
    return jsonResponse({ revalidated: false, error: 'Unauthorized' }, 401)
  }

  deps.revalidateTag(REVALIDATE_TAG, { expire: 0 })

  return jsonResponse({ revalidated: true, tag: REVALIDATE_TAG })
}

export async function POST(request: Request): Promise<Response> {
  return handleRevalidateRequest(request, { revalidateTag })
}
