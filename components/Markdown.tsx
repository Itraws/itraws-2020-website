import { Prose } from 'craft-ds/ds'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { cn } from '@/lib/utils'

interface MarkdownProps {
  source: string
  className?: string
}

export default async function Markdown({ source, className }: MarkdownProps) {
  return (
    <Prose isArticle className={cn('max-w-none', className)}>
      <MDXRemote source={source} />
    </Prose>
  )
}
