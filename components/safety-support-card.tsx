import { nigerianHelplines } from '@/lib/ask-options'
import { cn } from '@/lib/utils'

type SafetySupportCardProps = {
  id?: string
  className?: string
}

export function SafetySupportCard({ id, className }: SafetySupportCardProps) {
  return (
    <aside
      id={id}
      aria-label="Safety and crisis support"
      className={cn(
        'scroll-mt-24 flex flex-col gap-5 rounded-[28px_14px_30px_16px] border-2 border-[#E86A58]/40 bg-[#FAF5EE] p-6 text-[#2C1A12] shadow-xs sm:p-8',
        className,
      )}
    >
      <div className="flex flex-col gap-3">
        <span className="inline-flex w-fit rounded-full bg-[#E86A58] px-3.5 py-1 text-xs font-bold tracking-[0.14em] text-[#FAF5EE] uppercase">
          Support &amp; safety
        </span>
        <p className="text-lg leading-relaxed text-pretty">
          If things feel too heavy right now, please talk to someone today. A close friend, a family member, a pastor,
          or a counselor can help in ways a form cannot.
        </p>
        <p className="text-lg font-semibold leading-relaxed text-pretty">
          If you are in danger or thinking of ending your life, contact your local emergency services immediately.
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <p className="text-sm font-bold tracking-[0.12em] uppercase text-foreground/80">Helplines in Nigeria</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {nigerianHelplines.map((line) => (
            <li key={line.name} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="font-display text-base font-bold text-foreground">{line.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/85">{line.details}</p>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
