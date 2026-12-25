import { describe, expect, test } from 'bun:test'
import { NextRequest } from 'next/server'
import proxy, { config } from '../proxy'

const matchesMatcher = (pathname: string): boolean =>
  new RegExp(`^${config.matcher}$`).test(pathname)

describe('locale proxy', () => {
  test.each([
    ['https://www.itraws.com/blog/en-slug', '/blog/en-slug'],
    ['https://www.itraws.com/blog/v2.0-launch', '/blog/v2.0-launch'],
    ['https://www.itraws.com/fr/blog/v2.0-launch', '/fr/blog/v2.0-launch'],
    ['https://www.itraws.com/blog/next.js', '/blog/next.js'],
    ['https://www.itraws.com/fr/blog/next.js', '/fr/blog/next.js'],
    ['https://www.itraws.com/fr/blog/fr-slug', '/fr/blog/fr-slug'],
    ['https://www.itraws.com/about', '/about'],
  ])('forwards the requested pathname for %s', (requestUrl, expectedPathname) => {
    const response = proxy(new NextRequest(requestUrl))

    expect(response.headers.get('x-middleware-request-x-pathname')).toBe(expectedPathname)
  })

  test.each([
    ['/blog/v2.0-launch', true],
    ['/fr/blog/v2.0-launch', true],
    ['/blog/launch-v1.0', true],
    ['/blog/next.js', true],
    ['/fr/blog/next.js', true],
    ['/blog/changelog.css', true],
    ['/fr/blog/archive.json', true],
    ['/blog', true],
    ['/fr/blog', true],
    ['/favicon.ico', false],
    ['/images/og-image.png', false],
    ['/brand/logo-default.svg', false],
    ['/assets/app.js', false],
    ['/data/config.json', false],
    ['/sitemap.xml', false],
    ['/robots.txt', false],
    ['/api/subscribe', false],
    ['/api/trpc/content.getHome', false],
    ['/_next/static/chunk.js', false],
  ])('matches middleware for %s: %s', (pathname, expected) => {
    expect(matchesMatcher(pathname)).toBe(expected)
  })
})
