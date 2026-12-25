import { describe, expect, test } from 'bun:test'
import { NextRequest } from 'next/server'
import proxy from '../proxy'

describe('locale proxy', () => {
  test.each([
    ['https://www.itraws.com/blog/en-slug', '/blog/en-slug'],
    ['https://www.itraws.com/fr/blog/fr-slug', '/fr/blog/fr-slug'],
    ['https://www.itraws.com/about', '/about'],
  ])('forwards the requested pathname for %s', (requestUrl, expectedPathname) => {
    const response = proxy(new NextRequest(requestUrl))

    expect(response.headers.get('x-middleware-request-x-pathname')).toBe(expectedPathname)
  })
})
