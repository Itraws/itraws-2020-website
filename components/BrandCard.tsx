import { ArrowUpRight } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

interface BrandCardProps {
  variant?: 'primary' | 'secondary'
  label: string
  title: string
  description: string
  href?: string
}

export default function BrandCard({
  variant = 'primary',
  label,
  title,
  description,
  href,
}: BrandCardProps) {
  return (
    <Card variant={variant}>
      {variant === 'primary' ? (
        <div className="flex items-center justify-between gap-4">
          <p className="type-data text-peru">{label}</p>
          {href ? (
            <Button variant="icon" size="icon" asChild>
              <a href={href} aria-label={`Open ${title}`}>
                <ArrowUpRight className="size-5" />
              </a>
            </Button>
          ) : (
            <span
              aria-hidden="true"
              className={buttonVariants({ variant: 'icon', size: 'icon' })}
            >
              <ArrowUpRight className="size-5" />
            </span>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <p className="type-data shrink-0 text-peru">{label}</p>
          <Separator className="w-auto min-w-0 flex-1 bg-wheat" />
        </div>
      )}
      <div className="flex flex-col gap-6">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
    </Card>
  )
}
