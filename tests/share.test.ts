import { describe, expect, test } from 'bun:test'
import { buildShareLinks } from '../lib/share'

const target = {
  url: 'https://www.itraws.com/fr/blog/post-1',
  title: 'Title & more',
  description: 'Excerpt for sharing',
}

const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(target.url)}`
const twitterHref = `https://twitter.com/intent/tweet?url=${encodeURIComponent(target.url)}&text=${encodeURIComponent(target.title)}&hashtags=itraws`
const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(target.url)}&title=${encodeURIComponent(target.title)}&summary=${encodeURIComponent(target.description)}`

describe('share links', () => {
  test('maps each channel label to its own URL regardless of order', () => {
    const links = buildShareLinks(['LinkedIn', 'X', 'Facebook'], target)
    expect(links).toEqual([
      { label: 'LinkedIn', href: linkedinHref },
      { label: 'X', href: twitterHref },
      { label: 'Facebook', href: facebookHref },
    ])
  })

  test('skips unknown labels without shifting recognized URLs', () => {
    const links = buildShareLinks(['Reddit', 'Facebook', 'Mastodon'], target)
    expect(links).toEqual([{ label: 'Facebook', href: facebookHref }])
  })

  test('accepts case-insensitive Twitter and X aliases', () => {
    expect(buildShareLinks(['TWITTER', 'x', ' twitter '], target)).toEqual([
      { label: 'TWITTER', href: twitterHref },
      { label: 'x', href: twitterHref },
      { label: ' twitter ', href: twitterHref },
    ])
  })

  test('renders no links when channels are removed or blank', () => {
    expect(buildShareLinks([], target)).toEqual([])
    expect(buildShareLinks(['', '  '], target)).toEqual([])
  })

  test('skips inherited prototype names without throwing', () => {
    expect(
      buildShareLinks(['__proto__', 'constructor', 'toString', 'Facebook'], target),
    ).toEqual([{ label: 'Facebook', href: facebookHref }])
  })
})
