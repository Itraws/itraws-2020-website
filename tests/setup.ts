import { mock } from 'bun:test'

// Bun does not apply React Server Component export conditions, so the
// `server-only` guard package would throw in unit tests that import server
// modules directly. The guard stays enforced by Next.js at build time.
mock.module('server-only', () => ({}))
