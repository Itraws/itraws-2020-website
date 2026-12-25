import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { NextIntlClientProvider } from 'next-intl'
import Footer from '../components/Footer'
import type { SiteFooterContent } from '../content/types'

const footer: SiteFooterContent = {
  tagline: 'Tagline',
  slogan: 'Slogan',
  findLabel: 'Find',
  socials: [
    { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
    { label: 'Facebook', href: 'https://facebook.com/itraws', display: false },
  ],
  copyright: 'Copyright',
  privacyLink: { label: 'Privacy', href: '/privacy' },
}

describe('Footer', () => {
  test('renders only displayed social links', () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={{}}>
        <Footer footer={footer} />
      </NextIntlClientProvider>,
    )

    expect(html).toContain('LinkedIn')
    expect(html).toContain('https://linkedin.com/company/itraws')
    expect(html).not.toContain('Facebook')
    expect(html).not.toContain('https://facebook.com/itraws')
  })
})
