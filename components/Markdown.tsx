import { Prose } from 'craft-ds/ds'
import { MDXRemote } from 'next-mdx-remote/rsc'

export default async function Markdown({ source }: { source: string }) {
  return (
    <Prose isArticle isSpaced>
      <MDXRemote source={source} />
    </Prose>
  )
}
