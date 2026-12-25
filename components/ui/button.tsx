import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-[4px] border border-transparent bg-clip-padding font-sans text-[16px] leading-[1.4] font-normal tracking-[-0.02em] whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-ink text-white hover:bg-grey',
        secondary: 'border-tan bg-white text-ink hover:bg-smoke',
        emphasis: 'bg-peru text-white hover:bg-peru/90',
        outline: 'border-tan bg-white text-ink hover:bg-smoke',
        ghost: 'text-saddle-brown hover:bg-wheat/60 hover:text-ink',
        yellow: 'bg-yellow text-ink hover:bg-yellow/80',
        blue: 'bg-dark-blue text-white hover:bg-dark-blue/90',
        purple: 'bg-dark-purple text-white hover:bg-dark-purple/90',
        icon: 'border-tan bg-white text-ink hover:bg-smoke',
        destructive: 'bg-tomato text-ink hover:bg-tomato/90',
        link: 'text-peru underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-[50px] px-6',
        sm: 'h-[40px] px-4',
        lg: 'h-[50px] px-6',
        icon: 'size-[40px] p-0',
        'icon-sm': 'size-[36px] p-0',
      },
    },
    compoundVariants: [
      { variant: 'icon', class: 'size-[40px] p-0' },
      { variant: 'link', class: 'h-auto border-0 bg-transparent p-0' },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
