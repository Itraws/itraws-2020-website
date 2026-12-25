import { createTRPCRouter } from '../init'
import { contentRouter } from './content'

export const appRouter = createTRPCRouter({
  content: contentRouter,
})

export type AppRouter = typeof appRouter
