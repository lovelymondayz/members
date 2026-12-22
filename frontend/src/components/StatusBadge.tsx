type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'

interface StatusBadgeProps {
  status: InvoiceStatus
}

const styles: Record<InvoiceStatus, { dot: string; bg: string }> = {
  draft: { dot: 'bg-text-subtle', bg: 'bg-surface-alt' },
  sent: { dot: 'bg-info', bg: 'bg-info-subtle' },
  paid: { dot: 'bg-success', bg: 'bg-success-subtle' },
  overdue: { dot: 'bg-danger', bg: 'bg-danger-subtle' },
  cancelled: { dot: 'bg-text-subtle', bg: 'bg-surface-alt' },
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const s = styles[status] ?? styles.draft
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize text-text ${s.bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {status}
    </span>
  )
}
