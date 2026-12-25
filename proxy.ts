import { NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

const intlMiddleware = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-pathname', request.nextUrl.pathname)
  return intlMiddleware(new NextRequest(request, { headers: requestHeaders }))
}

export const config = {
  // Keep every /blog/<slug> request in next-intl middleware, even when the
  // CMS slug ends in an asset-like extension (e.g. /blog/next.js). Real static
  // asset paths outside /blog (and /fr/blog) stay excluded.
  matcher:
    '/((?!api|trpc|_next|_vercel|(?!(?:(?:en|fr)/)?blog/).*\\.(?:ico|png|jpe?g|gif|svg|webp|avif|css|js|mjs|map|woff2?|ttf|otf|eot|txt|xml|json|webmanifest|mp4|webm|ogg|pdf)$).*)',
}
