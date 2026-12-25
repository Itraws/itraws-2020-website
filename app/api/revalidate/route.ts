import { revalidatePath, revalidateTag } from 'next/cache'
import { validatePreviewTarget } from '@/lib/preview'
import { secretsMatch } from '@/lib/preview-token'

export const dynamic = 'force-dynamic'

const REVALIDATE_TAG = 'strapi'
const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
} as const
const MAX_PATHS = 50

export interface RevalidateRouteDeps {
  secret?: string
  revalidateTag: (tag: string, profile: { expire: number }) => void
  revalidatePath: (path: string) => void
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS })
}

async function collectRequestedPaths(request: Request): Promise<string[] | null> {
  const requestUrl = new URL(request.url)
  const rawPaths: unknown[] = [...requestUrl.searchParams.getAll('path')]

  const body = await request.json().catch(() => null)
  const providedBody =
    body && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null
  if (typeof providedBody?.path === 'string') rawPaths.push(providedBody.path)
  if (Array.isArray(providedBody?.paths)) {
    rawPaths.push(...(providedBody.paths as unknown[]))
  }

  if (rawPaths.length > MAX_PATHS) return null
  const paths: string[] = []
  for (const raw of rawPaths) {
    if (typeof raw !== 'string' || raw.trim().length === 0) return null
    const target = validatePreviewTarget(raw, null)
    if (!target) return null
    if (!paths.includes(target.path)) paths.push(target.path)
  }
  return paths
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

  const paths = await collectRequestedPaths(request)
  if (paths === null) {
    return jsonResponse({ revalidated: false, error: 'Invalid path' }, 400)
  }

  deps.revalidateTag(REVALIDATE_TAG, { expire: 0 })
  for (const path of paths) {
    deps.revalidatePath(path)
  }

  return jsonResponse({ revalidated: true, tag: REVALIDATE_TAG, paths })
}

export async function POST(request: Request): Promise<Response> {
  return handleRevalidateRequest(request, { revalidateTag, revalidatePath })
}
