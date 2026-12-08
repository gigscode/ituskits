import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-muted-foreground/60 bg-card p-8 sm:p-10">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <p className="max-w-xl text-lg leading-relaxed text-pretty text-foreground/85">{description}</p>
      {action}
    </div>
  )
}
