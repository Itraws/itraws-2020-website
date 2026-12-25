import 'server-only'

import { cache } from 'react'
import { headers } from 'next/headers'
import { createTRPCOptionsProxy, unstable_createHydrateClient } from '@trpc/tanstack-react-query'
import type { FetchQueryOptions, QueryKey } from '@tanstack/react-query'
import { createCallerFactory, createTRPCContext } from './init'
import { appRouter } from './routers/_app'
import { makeQueryClient } from './query-client'

export const getQueryClient = cache(makeQueryClient)

export const createContext = cache(async () => {
  const requestHeaders = new Headers(await headers())
  requestHeaders.set('x-trpc-source', 'rsc')
  return createTRPCContext({ headers: requestHeaders })
})

export const trpc = createTRPCOptionsProxy({
  router: appRouter,
  ctx: createContext,
  queryClient: getQueryClient,
})

export const HydrateClient = unstable_createHydrateClient(getQueryClient)

export async function prefetch<
  TQueryFnData = unknown,
  TError = Error,
  TData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
>(queryOptions: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>): Promise<void> {
  await getQueryClient().prefetchQuery(queryOptions)
}

const createCaller = createCallerFactory(appRouter)

export const getCaller = cache(async () => createCaller(await createContext()))
