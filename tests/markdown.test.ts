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
      '<img src="x" onerror="alert(1)" />',
      '',
      '<Foo />',
      '',
      '- First item',
      '- Second item',
      '',
      '[Docs](https://example.com/docs)',
      '',
      'Keep *emphasis* and {literal} text.',
    ].join('\n')

    const html = renderToStaticMarkup(await renderCmsMarkdown(source))

    expect(html).toContain('<h2>Overview</h2>')
    expect(html).toContain('<li>First item</li>')
    expect(html).toContain('<a href="https://example.com/docs">Docs</a>')
    expect(html).toContain('<em>emphasis</em>')
    expect(html).toContain('{literal}')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('pwned')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('<Foo')
  })
})
