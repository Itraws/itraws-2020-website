import { cn } from '@/lib/utils'

interface SectionKickerProps {
  label: string
  tone?: 'light' | 'dark'
  className?: string
}

export default function SectionKicker({ label, tone = 'light', className }: SectionKickerProps) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 font-mono text-[16px] leading-[1.35] tracking-[0.05em] uppercase',
        tone === 'dark' ? 'text-wheat' : 'text-saddle-brown',
        className,
      )}
    >
      <span aria-hidden="true" className="h-[3px] w-6 shrink-0 rounded-[1.5px] bg-tomato" />
      <span className="text-trim">{label}</span>
    </p>
  )
}
