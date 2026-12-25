import { Prose } from 'craft-ds/ds'
import { renderCmsMarkdown } from '@/lib/markdown'
import { cn } from '@/lib/utils'

interface MarkdownProps {
  source: string
  className?: string
}

export default async function Markdown({ source, className }: MarkdownProps) {
  return (
    <Prose isArticle className={cn('max-w-none', className)}>
      {await renderCmsMarkdown(source)}
    </Prose>
  )
}
