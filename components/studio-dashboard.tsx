'use client'

import { useState } from 'react'
import { StudioInbox } from '@/components/studio-inbox'
import { StudioSalesPanel } from '@/components/studio-sales-panel'
import type { ThreadWithMessages } from '@/lib/ask-threads'
import type { StudioSalesSummary } from '@/lib/flash-sale-db'
import { cn } from '@/lib/utils'

type StudioDashboardProps = {
  adminEmail: string
  initialThreads: ThreadWithMessages[]
  threadsError: string | null
  salesSummary: StudioSalesSummary | null
  salesError: string | null
  fallbackPaymentUrl: string | null
}

export function StudioDashboard({
  adminEmail,
  initialThreads,
  threadsError,
  salesSummary,
  salesError,
  fallbackPaymentUrl,
}: StudioDashboardProps) {
  const [tab, setTab] = useState<'inbox' | 'sales'>('inbox')

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Studio workspace views" className="flex flex-wrap gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'inbox'}
          onClick={() => setTab('inbox')}
          className={cn(
            'rounded-full px-5 py-2.5 text-sm font-bold transition-colors',
            tab === 'inbox'
              ? 'bg-foreground text-background'
              : 'border border-border bg-card text-foreground hover:bg-muted',
          )}
        >
          Messages Inbox ({initialThreads.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sales'}
          onClick={() => setTab('sales')}
          className={cn(
            'rounded-full px-5 py-2.5 text-sm font-bold transition-colors',
            tab === 'sales'
              ? 'bg-foreground text-background'
              : 'border border-border bg-card text-foreground hover:bg-muted',
          )}
        >
          AI Animation Sales ({salesSummary?.paidOrders ?? 0})
        </button>
      </div>

      {tab === 'inbox' ? (
        <StudioInbox adminEmail={adminEmail} initialThreads={initialThreads} loadError={threadsError} />
      ) : (
        <StudioSalesPanel
          summary={salesSummary}
          error={salesError}
          fallbackPaymentUrl={fallbackPaymentUrl}
        />
      )}
    </div>
  )
}
