import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { CaptionedImage } from '@/content/types'

interface PhotoPanelProps {
  image: CaptionedImage
  width: number
  height: number
  className?: string
  sizes?: string
  preload?: boolean
  /** Home hero variant: wider caption inset, deeper gradient and a tomato marker. */
  hero?: boolean
  /** Vertical focus for cropped images. */
  imagePosition?: 'center' | 'top'
}

export default function PhotoPanel({
  image,
  width,
  height,
  className,
  sizes,
  preload = false,
  hero = false,
  imagePosition = 'center',
}: PhotoPanelProps) {
  return (
    <div className={cn('relative overflow-hidden rounded-[16px]', className)}>
      <Image
        src={image.src}
        alt={image.alt}
        width={width}
        height={height}
        preload={preload}
        sizes={sizes}
        className={cn(
          'h-full w-full object-cover',
          imagePosition === 'top' ? 'object-top' : 'object-center',
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 bg-gradient-to-b from-[#04131400]',
          hero ? 'to-[#041314d6]' : 'to-[#041314cf]',
        )}
      />
      <p
        className={cn(
          'absolute flex items-center gap-[12px] font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-white uppercase',
          hero ? 'bottom-[28px] left-[28px]' : 'bottom-[24px] left-[26px]',
        )}
      >
        {hero ? (
          <span aria-hidden="true" className="size-[7px] shrink-0 rounded-[3.5px] bg-tomato" />
        ) : null}
        {image.caption}
      </p>
    </div>
  )
}
