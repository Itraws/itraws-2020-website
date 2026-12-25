import type { ReactNode } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'

const CMS_MARKDOWN_OPTIONS = { mdxOptions: { format: 'md' as const } }

export async function renderCmsMarkdown(source: string): Promise<ReactNode> {
  return MDXRemote({ source, options: CMS_MARKDOWN_OPTIONS })
}
