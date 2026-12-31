export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'

export interface Invoice {
  invoice_id: string
  invoice_number: string
  amount: number
  status: InvoiceStatus
  description?: string
  due_date?: string
  member_code?: string
  member_name?: string
}

export const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const isUnpaid = (i: Invoice) => i.status !== 'paid' && i.status !== 'cancelled'

/** Whole days past the due date. The API never marks an invoice overdue by itself, so the date decides. */
export function daysLate(i: Invoice): number {
  if (!isUnpaid(i) || !i.due_date) return 0
  const due = new Date(i.due_date)
  const today = new Date()
  const days = Math.round(
    (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
      Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate())) /
      86_400_000,
  )
  return Math.max(0, days)
}

/** Earliest due date first; invoices without a due date go last. */
export const byDueDate = (a: Invoice, b: Invoice) =>
  (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')

export const invoiceHolder = (i: Invoice) => i.member_name || i.member_code || 'Member removed'
