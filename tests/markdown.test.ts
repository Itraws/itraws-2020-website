import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { renderCmsMarkdown } from '../lib/markdown'

describe('CMS markdown renderer', () => {
  test('renders markdown while discarding embedded HTML and JSX', async () => {
    const source = [
      '## Overview',
      '',
      '<script>alert("pwned")</script>',
      '',
      '<Foo />',
      '',
      'Keep *emphasis* and {literal} text.',
    ].join('\n')

    const html = renderToStaticMarkup(await renderCmsMarkdown(source))

    expect(html).toContain('<h2>Overview</h2>')
    expect(html).toContain('<em>emphasis</em>')
    expect(html).toContain('{literal}')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('pwned')
    expect(html).not.toContain('<Foo')
  })
})
