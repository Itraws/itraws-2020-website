import { initTRPC } from '@trpc/server'
import superjson from 'superjson'

export interface TRPCContext {
  headers: Headers
  previewToken?: string
}

export function createTRPCContext({
  headers,
  previewToken,
}: {
  headers: Headers
  previewToken?: string
}): TRPCContext {
  return { headers, previewToken }
}

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
})

export const createTRPCRouter = t.router
export const createCallerFactory = t.createCallerFactory
export const publicProcedure = t.procedure
