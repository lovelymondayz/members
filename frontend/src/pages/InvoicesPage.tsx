import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Skeleton from '../components/Skeleton'
import LoadError from '../components/LoadError'
import DueDate from '../components/DueDate'
import StatusBadge from '../components/StatusBadge'
import { api } from '../api/client'
import { byDueDate, invoiceHolder, isUnpaid, rupiah } from '../lib/format'
import type { Invoice } from '../lib/format'
import { toast } from '../lib/toast'
import { useAuthStore } from '../store/authStore'

interface Member {
  member_id: string
  store_id: string
  member_code: string
  user_name?: string
}

export default function InvoicesPage() {
  const [showCreate, setShowCreate] = useState(false)
  const role = useAuthStore((s) => s.user?.role)
  const isMember = role === 'member'

  const { data: invoices, isLoading, error, refetch } = useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const res = await api.get('/invoices')
      return res.data as Invoice[]
    },
  })

  const { data: members } = useQuery({
    queryKey: ['members'],
    queryFn: async () => {
      const res = await api.get('/members')
      return res.data as Member[]
    },
    enabled: !isMember,
  })

  if (isLoading) return <Skeleton className="h-64 w-full" label="Loading invoices" />

  const heading = <h1 className="text-3xl font-semibold text-text">{isMember ? 'My invoices' : 'Invoices'}</h1>
  if (error || !invoices) return <>{heading}<LoadError what="invoices" error={error} onRetry={refetch} /></>

  const unpaid = invoices.filter(isUnpaid).sort(byDueDate)
  const closed = invoices.filter((i) => !isUnpaid(i))

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        {heading}
        {!isMember && (
          <button type="button" onClick={() => setShowCreate(!showCreate)} aria-expanded={showCreate} className="btn btn-primary no-print">
            {showCreate ? 'Close form' : 'Create invoice'}
          </button>
        )}
      </div>

      {showCreate && <InvoiceForm members={members ?? []} needsStore={role === 'super_admin'} onClose={() => setShowCreate(false)} />}

      {invoices.length === 0 ? (
        <div className="panel mt-6 p-6">
          <p className="text-lg font-semibold text-text">No invoices yet</p>
          <p className="mt-1 text-text-muted">
            {isMember ? 'Invoices from your store will be listed here.' : 'Create one for a member with an amount and, if you like, a due date.'}
          </p>
        </div>
      ) : (
        <>
          <InvoiceGroup title="To collect" note={rupiah(unpaid.reduce((t, i) => t + i.amount, 0))} invoices={unpaid} empty="Nothing to collect. Every invoice is paid or cancelled." canPay={!isMember} />
          {closed.length > 0 && <InvoiceGroup title="Paid and cancelled" invoices={closed} empty="" canPay={false} />}
        </>
      )}
    </>
  )
}

interface InvoiceGroupProps {
  title: string
  note?: string
  invoices: Invoice[]
  empty: string
  canPay: boolean
}

function InvoiceGroup({ title, note, invoices, empty, canPay }: InvoiceGroupProps) {
  return (
    <section className="mt-8" aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-xl font-semibold text-text">{title}</h2>
        {note && <p className="text-xl font-semibold tabular-nums text-text">{note}</p>}
      </div>
      {invoices.length === 0 ? (
        <p className="panel mt-3 p-6 text-text-muted">{empty}</p>
      ) : (
        <ul className="panel mt-3 divide-y divide-border">
          {invoices.map((inv) => <InvoiceRow key={inv.invoice_id} invoice={inv} canPay={canPay} />)}
        </ul>
      )}
    </section>
  )
}

function InvoiceRow({ invoice, canPay }: { invoice: Invoice; canPay: boolean }) {
  const [paying, setPaying] = useState(false)
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const qc = useQueryClient()
  const fieldID = `pay-${invoice.invoice_id}`

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount) return
    setSaving(true)
    try {
      await api.post(`/invoices/${invoice.invoice_id}/pay`, { amount: parseFloat(amount) })
      toast.success(`Payment recorded for ${invoice.invoice_number}`)
      setPaying(false)
      setAmount('')
      qc.invalidateQueries({ queryKey: ['invoices'] })
    } catch {
      toast.error("Couldn't record the payment. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <li className="px-4 py-4 md:px-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
        <div className="min-w-0 md:flex-1">
          <p className="break-words font-semibold text-text">{invoiceHolder(invoice)}</p>
          <p className="break-words text-sm text-text-muted">
            {invoice.invoice_number}
            {invoice.description && `, ${invoice.description}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 md:w-40 md:flex-col md:items-start">
          <StatusBadge status={invoice.status} />
          <DueDate invoice={invoice} />
        </div>
        <div className="flex items-center justify-between gap-4 md:contents">
          <p className="text-lg font-semibold tabular-nums text-text md:w-40 md:text-right">{rupiah(invoice.amount)}</p>
          {canPay && (
            <button
              type="button"
              onClick={() => { setPaying(!paying); setAmount(String(invoice.amount)) }}
              aria-expanded={paying}
              aria-label={`Record payment for ${invoice.invoice_number}`}
              className="btn btn-outline no-print whitespace-nowrap"
            >
              Record payment
            </button>
          )}
        </div>
      </div>

      {paying && (
        <form onSubmit={handlePay} className="no-print mt-4 flex flex-wrap items-end gap-3 rounded-lg bg-surface-alt p-4">
          <div className="w-full sm:w-48">
            <label htmlFor={fieldID} className="mb-1 block text-sm font-semibold">Amount received (Rp)</label>
            <input id={fieldID} type="number" min="1" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} className="field" autoFocus required />
          </div>
          <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : 'Save payment'}</button>
          <button type="button" onClick={() => setPaying(false)} className="btn btn-outline">Cancel</button>
          <p className="basis-full text-sm text-text-muted">Saving marks the whole invoice as paid, even if the amount is lower.</p>
        </form>
      )}
    </li>
  )
}

interface InvoiceFormProps {
  members: Member[]
  needsStore: boolean
  onClose: () => void
}

function InvoiceForm({ members, needsStore, onClose }: InvoiceFormProps) {
  const [memberID, setMemberID] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const qc = useQueryClient()

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/invoices', {
        member_id: memberID,
        amount: parseFloat(amount),
        due_date: dueDate,
        description,
        // A super admin has no store of their own; the invoice belongs to the member's store.
        ...(needsStore ? { store_id: members.find((m) => m.member_id === memberID)?.store_id } : {}),
      })
      toast.success('Invoice created')
      onClose()
      qc.invalidateQueries({ queryKey: ['invoices'] })
    } catch {
      toast.error("Couldn't create the invoice. Check the amount and try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleCreate} className="panel no-print mt-6 p-4 md:p-6" aria-labelledby="new-invoice">
      <h2 id="new-invoice" className="text-xl font-semibold text-text">New invoice</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="invoice-member" className="mb-1 block text-sm font-semibold">Member</label>
          <select id="invoice-member" value={memberID} onChange={(e) => setMemberID(e.target.value)} className="field" required>
            <option value="">Choose a member</option>
            {members.map((m) => (
              <option key={m.member_id} value={m.member_id}>
                {m.user_name ? `${m.user_name} (${m.member_code})` : m.member_code}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="invoice-amount" className="mb-1 block text-sm font-semibold">Amount (Rp)</label>
          <input id="invoice-amount" type="number" min="1" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500000" className="field" required />
        </div>
        <div>
          <label htmlFor="invoice-due" className="mb-1 block text-sm font-semibold">Due date (optional)</label>
          <input id="invoice-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="invoice-description" className="mb-1 block text-sm font-semibold">Description (optional)</label>
          <input id="invoice-description" type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Monthly membership fee" className="field" />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={submitting} className="btn btn-primary">{submitting ? 'Creating…' : 'Create invoice'}</button>
        <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
      </div>
    </form>
  )
}
