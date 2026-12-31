import { CircleAlert } from 'lucide-react'
import { daysLate, isUnpaid, shortDate } from '../lib/format'
import type { Invoice } from '../lib/format'

/** Due date in words. Late invoices say by how many days, with an icon and not colour alone. */
export default function DueDate({ invoice }: { invoice: Invoice }) {
  if (!invoice.due_date) return <p className="text-sm text-text-muted">No due date</p>
  const late = daysLate(invoice)
  if (late > 0) {
    return (
      <p className="inline-flex items-center gap-1 rounded-sm bg-danger-subtle px-2 py-0.5 text-sm font-semibold text-text">
        <CircleAlert size={16} strokeWidth={1.5} aria-hidden="true" />
        {late} {late === 1 ? 'day' : 'days'} late
      </p>
    )
  }
  return <p className="text-sm text-text-muted">{isUnpaid(invoice) ? 'Due' : 'Was due'} {shortDate(invoice.due_date)}</p>
}
