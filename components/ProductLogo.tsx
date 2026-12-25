import Image from 'next/image'
import type { LogoContent } from '@/content/types'
import { cn } from '@/lib/utils'

interface ProductLogoProps {
  logo: LogoContent
  className?: string
}

export default function ProductLogo({ logo, className }: ProductLogoProps) {
  return (
    <Image
      src={logo.src}
      alt={logo.alt}
      width={logo.width}
      height={logo.height}
      unoptimized
      className={cn('h-11 w-auto sm:h-14', className)}
    />
  )
}
