import Image from 'next/image'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  variant?: 'default' | 'light'
  /** Height of the logo mark in px. The wordmark scales with it. */
  height?: number
  className?: string
}

export default function BrandLogo({ variant = 'default', height = 40, className }: BrandLogoProps) {
  const src = variant === 'light' ? '/brand/logo-light.svg' : '/brand/logo-default.svg'

  return (
    <span
      className={cn(
        'inline-flex items-center',
        variant === 'light' ? 'text-white' : 'text-ink',
        className,
      )}
      style={{ gap: `${height * 0.08}px`, height: `${height}px` }}
    >
      <Image
        src={src}
        alt="Itraws"
        width={147.721}
        height={74.9194}
        unoptimized
        style={{ height: `${height}px`, width: 'auto' }}
      />
      <span
        aria-hidden="true"
        className="font-normal"
        style={{
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: `${height * 1.353}px`,
          lineHeight: 1,
        }}
      >
        itraws
      </span>
    </span>
  )
}
