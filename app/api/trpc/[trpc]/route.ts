import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { getPreviewState } from '@/lib/preview-server'
import { createTRPCContext } from '@/trpc/init'
import { appRouter } from '@/trpc/routers/_app'

export async function handleTRPCRequest(
  req: Request,
  resolvePreviewToken: () => Promise<string | undefined>,
): Promise<Response> {
  const previewToken = await resolvePreviewToken()
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: () => createTRPCContext({ headers: req.headers, previewToken }),
  })
}

function handler(req: Request) {
  return handleTRPCRequest(req, async () => (await getPreviewState()).previewToken)
}

export { handler as GET, handler as POST }
