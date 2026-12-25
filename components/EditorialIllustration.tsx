import Image from 'next/image'
import { cn } from '@/lib/utils'

interface EditorialIllustrationProps {
  alt: string
  className?: string
}

interface IllustrationLayer {
  src: string
  box: string
  inner?: string
}

const BASE = '/images/journal-illustration'

/**
 * Figma "Featured editorial illustration": layered SVG terrain on a 720×368
 * canvas. Every layer keeps its exact percentage box so the composition
 * scales uniformly with the container.
 */
const LAYERS: readonly IllustrationLayer[] = [
  { src: `${BASE}/rising-sun.svg`, box: 'inset-[9.24%_18.47%_49.46%_60.42%]' },
  {
    src: `${BASE}/field-lines.svg`,
    box: 'inset-[46.2%_5.56%_21.74%_27.08%]',
    inner: 'inset-[0_0_-0.37%_0]',
  },
  {
    src: `${BASE}/eastern-foundation.svg`,
    box: 'inset-[30.43%_8.47%_34.78%_62.08%]',
    inner: 'inset-[0_-0.31%_-0.51%_0]',
  },
  {
    src: `${BASE}/eastern-terrace.svg`,
    box: 'inset-[25.82%_10.56%_46.74%_63.89%]',
    inner: 'inset-[0_-0.35%_-0.64%_0]',
  },
  {
    src: `${BASE}/eastern-crown.svg`,
    box: 'inset-[21.2%_13.47%_55.71%_66.53%]',
    inner: 'inset-[-0.76%_-0.45%]',
  },
  {
    src: `${BASE}/western-foundation.svg`,
    box: 'inset-[43.21%_40.42%_25.82%_32.22%]',
    inner: 'inset-[0_-0.33%_-0.57%_0]',
  },
  {
    src: `${BASE}/western-terrace.svg`,
    box: 'inset-[38.86%_43.06%_35.87%_34.86%]',
    inner: 'inset-[0_-0.41%_-0.7%_-0.41%]',
  },
  {
    src: `${BASE}/western-crown.svg`,
    box: 'inset-[39.13%_47.5%_45.38%_38.06%]',
    inner: 'inset-[0_-0.58%_-1.05%_0]',
  },
  {
    src: `${BASE}/ridge-link.svg`,
    box: 'inset-[30.98%_31.25%_51.09%_49.17%]',
    inner: 'inset-[-0.93%_-0.17%_-0.67%_-0.35%]',
  },
  {
    src: `${BASE}/southern-foundation.svg`,
    box: 'inset-[55.43%_15%_7.34%_48.61%]',
    inner: 'inset-[-0.51%_-0.27%]',
  },
  {
    src: `${BASE}/southern-terrace.svg`,
    box: 'inset-[53.8%_17.64%_16.58%_51.11%]',
    inner: 'inset-[-0.64%_-0.31%]',
  },
  {
    src: `${BASE}/southern-crown.svg`,
    box: 'inset-[54.35%_22.5%_23.37%_55.14%]',
    inner: 'inset-[-0.85%_-0.43%]',
  },
  {
    src: `${BASE}/terrain-circuit.svg`,
    box: 'inset-[24.73%_7.31%_25.16%_35.5%]',
    inner: 'inset-[-0.3%_0_0_0]',
  },
]

export default function EditorialIllustration({ alt, className }: EditorialIllustrationProps) {
  return (
    <figure
      className={cn(
        'flex h-full w-full items-center justify-center overflow-hidden bg-ink',
        className,
      )}
    >
      <figcaption className="sr-only">{alt}</figcaption>
      <div className="relative aspect-[720/368] h-full w-full">
        {LAYERS.map((layer) => (
          <div key={layer.src} className={cn('absolute', layer.box)}>
            {layer.inner ? (
              <div className={cn('absolute', layer.inner)}>
                <Image src={layer.src} alt="" fill unoptimized className="object-fill" />
              </div>
            ) : (
              <Image src={layer.src} alt="" fill unoptimized className="object-fill" />
            )}
          </div>
        ))}
      </div>
    </figure>
  )
}
