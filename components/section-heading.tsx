import { cn } from '@/lib/utils'

type SectionHeadingProps = {
  title: string
  eyebrow?: string
  description?: string
  as?: 'h1' | 'h2'
  id?: string
  className?: string
}

export function SectionHeading({
  title,
  eyebrow,
  description,
  as: Heading = 'h2',
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex max-w-2xl flex-col gap-3', className)}>
      {eyebrow ? (
        <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.18em] uppercase">
          <span aria-hidden="true" className="h-0.5 w-8 bg-primary" />
          {eyebrow}
        </p>
      ) : null}
      <Heading
        id={id}
        className="font-display text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl"
      >
        {title}
      </Heading>
      {description ? (
        <p className="text-xl leading-relaxed text-pretty text-foreground/85 sm:text-[22px]">{description}</p>
      ) : null}
    </div>
  )
}
