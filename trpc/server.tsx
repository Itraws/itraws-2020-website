import 'server-only'

import { cache } from 'react'
import { headers } from 'next/headers'
import { createCallerFactory, createTRPCContext } from './init'
import { appRouter } from './routers/_app'

const createContext = cache(async () => {
  const requestHeaders = new Headers(await headers())
  requestHeaders.set('x-trpc-source', 'rsc')
  return createTRPCContext({ headers: requestHeaders })
})

const createCaller = createCallerFactory(appRouter)

export const getCaller = cache(async () => createCaller(await createContext()))
