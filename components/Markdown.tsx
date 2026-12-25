import { MDXRemote } from 'next-mdx-remote/rsc'

export default async function Markdown({ source }: { source: string }) {
  return (
    <div className="blog-post">
      <MDXRemote source={source} />
    </div>
  )
}
