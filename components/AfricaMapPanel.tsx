import Image from 'next/image'
import { cn } from '@/lib/utils'

interface AfricaMapPanelProps {
  alt: string
  caption: string
  bordered?: boolean
  className?: string
}

export default function AfricaMapPanel({
  alt,
  caption,
  bordered = false,
  className,
}: AfricaMapPanelProps) {
  return (
    <div
      className={cn(
        'relative flex w-full flex-col items-center overflow-hidden rounded-[16px] bg-smoke pb-16 lg:h-auto lg:aspect-[610/454] lg:justify-center lg:pb-0',
        bordered && 'border border-wheat',
        className,
      )}
    >
      <Image
        src="/images/africa-map.svg"
        alt={alt}
        width={418.894}
        height={396}
        unoptimized
        className="mt-4 h-auto w-[84%] max-w-[419px] lg:mt-0 lg:h-[86%] lg:w-auto lg:max-w-none"
      />
      <p className="type-label absolute bottom-[20px] left-[24px] text-saddle-brown">{caption}</p>
    </div>
  )
}
