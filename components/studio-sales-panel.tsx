import { formatNaira } from '@/lib/flash-sale-config'
import type { StudioSalesSummary } from '@/lib/flash-sale-db'

function formatDate(iso: string | null): string {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Africa/Lagos',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

export function StudioSalesPanel({
  summary,
  error,
  fallbackPaymentUrl,
}: {
  summary: StudioSalesSummary | null
  error?: string | null
  fallbackPaymentUrl: string | null
}) {
  const fallbackPayment = fallbackPaymentUrl ? (
    <aside className="flex flex-col gap-3 rounded-2xl border border-[#FFBA38]/60 bg-[#FFBA38]/15 p-5">
      <div>
        <h2 className="font-display text-xl font-extrabold text-foreground">Private Paystack fallback</h2>
        <p className="mt-1 text-sm leading-relaxed text-foreground/80">
          This fixed-price link does not follow the sale price and payments through it will not be recorded in this
          sales dashboard. Use it only when manually arranging a payment.
        </p>
      </div>
      <a
        href={fallbackPaymentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-fit items-center justify-center rounded-full bg-foreground px-5 py-2.5 text-sm font-bold text-background"
      >
        Open Paystack payment page
      </a>
    </aside>
  ) : null

  if (error || !summary) {
    return (
      <section className="flex flex-col gap-6">
        {fallbackPayment}
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-sm font-medium text-destructive">
          {error ?? 'Could not load AI Animation Starter sales data.'}
        </div>
      </section>
    )
  }

  return (
    <section aria-label="AI Animation Starter sales and UTM tracking" className="flex flex-col gap-8">
      {fallbackPayment}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Confirmed buyers</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-foreground">{summary.paidOrders}</p>
        </div>
        <div className="rounded-2xl border border-border bg-[#FFBA38]/25 p-5">
          <p className="text-xs font-bold tracking-wider text-[#2C1A12]/75 uppercase">Total revenue</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#2C1A12]">
            {formatNaira(summary.totalRevenueNgn)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Page views</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-foreground">{summary.pageViews}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Button clicks</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-foreground">{summary.ctaClicks}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Checkouts started</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-foreground">{summary.checkoutsStarted}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl font-extrabold text-foreground">Sales &amp; funnel by source</h2>
        {summary.bySource.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No traffic or sales recorded on /ai-animation yet. Share links with ?utm_source=tiktok, instagram,
            facebook, or youtube.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  <th className="py-3 pr-4">Source</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Clicks</th>
                  <th className="px-4 py-3">Checkouts</th>
                  <th className="px-4 py-3">Paid sales</th>
                  <th className="py-3 pl-4 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {summary.bySource.map((row) => (
                  <tr key={row.source}>
                    <td className="py-3 pr-4 font-bold text-foreground">{row.source}</td>
                    <td className="px-4 py-3 text-foreground/85">{row.pageViews}</td>
                    <td className="px-4 py-3 text-foreground/85">{row.ctaClicks}</td>
                    <td className="px-4 py-3 text-foreground/85">{row.checkoutsStarted}</td>
                    <td className="px-4 py-3 font-bold text-[#173A2B]">{row.paidOrders}</td>
                    <td className="py-3 pl-4 text-right font-bold text-foreground">
                      {formatNaira(row.revenueNgn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl font-extrabold text-foreground">Recent confirmed buyers</h2>
        {summary.recentPaidOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">Confirmed buyers will appear here once paid.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  <th className="py-3 pr-4">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">WhatsApp</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="py-3 pl-4">Paid (WAT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {summary.recentPaidOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-semibold text-foreground">{order.full_name}</td>
                    <td className="px-4 py-3 text-foreground/85">{order.email}</td>
                    <td className="px-4 py-3 text-foreground/85">{order.whatsapp}</td>
                    <td className="px-4 py-3 text-foreground/85">{order.utm_source || 'Direct'}</td>
                    <td className="px-4 py-3 font-bold text-foreground">{formatNaira(order.amount_ngn)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {order.payment_reference ?? order.id}
                    </td>
                    <td className="py-3 pl-4 text-muted-foreground">{formatDate(order.paid_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
