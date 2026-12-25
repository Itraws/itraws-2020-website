import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: ReactNode
  className?: string
  /** Wider 1632px column used by the journal article frames. */
  wide?: boolean
}

export default function PageContainer({ children, className, wide = false }: PageContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-5 sm:px-8 2xl:px-0',
        wide ? 'max-w-[1632px]' : 'max-w-[1440px]',
        className,
      )}
    >
      {children}
    </div>
  )
}
