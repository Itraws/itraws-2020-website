import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface SubscribeInputProps {
  id?: string
  inputLabel?: string
  placeholder?: string
  buttonLabel?: string
  className?: string
}

/**
 * Guide "Subscribe Input Item" pattern: Input + Button composed in a 72px
 * translucent pill. Styling only — wire it inside a client form when used.
 */
export default function SubscribeInput({
  id = 'subscribe-email',
  inputLabel = 'Email address',
  placeholder = 'Placeholder',
  buttonLabel = 'Subscribe',
  className,
}: SubscribeInputProps) {
  return (
    <fieldset
      aria-label="Newsletter subscribe input"
      className={cn(
        'flex h-[72px] w-full max-w-[470px] items-center justify-between gap-3 rounded-[8px] border border-tan/65 p-4 backdrop-blur-[27.5px]',
        className,
      )}
      style={{
        backgroundImage:
          'linear-gradient(98.7095deg, rgba(241, 241, 241, 0.16) 0%, rgba(241, 241, 241, 0.04) 100%)',
      }}
    >
      <label htmlFor={id} className="sr-only">
        {inputLabel}
      </label>
      <Input
        id={id}
        name="email"
        type="email"
        autoComplete="email"
        placeholder={placeholder}
        className="h-auto flex-1 rounded-none border-0 bg-transparent px-0 py-0 text-base leading-[1.4] tracking-[-0.02em] placeholder:text-tan focus-visible:ring-0"
      />
      <Button type="button" variant="emphasis" className="shrink-0">
        {buttonLabel}
      </Button>
    </fieldset>
  )
}
