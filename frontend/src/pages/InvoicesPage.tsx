import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Skeleton from '../components/Skeleton'
import { api } from '../api/client'
import { toast } from '../lib/toast'
import StatusBadge from '../components/StatusBadge'
import { useAuthStore } from '../store/authStore'

interface Invoice {
  invoice_id: string
  invoice_number: string
  amount: number
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  description?: string
  due_date?: string
  member_code?: string
  member_name?: string
}

interface Member {
  member_id: string
  store_id: string
  member_code: string
  user_name?: string
}

export default function InvoicesPage() {
  const [showCreate, setShowCreate] = useState(false)
  const [memberID, setMemberID] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [payingID, setPayingID] = useState<string | null>(null)
  const [payAmount, setPayAmount] = useState('')
  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'super_admin')
  const qc = useQueryClient()

  const { data: invoices, isLoading } = useQuery({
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
  })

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
        ...(isSuperAdmin ? { store_id: members?.find((m) => m.member_id === memberID)?.store_id } : {}),
      })
      setMemberID('')
      setAmount('')
      setDueDate('')
      setDescription('')
      setShowCreate(false)
      qc.invalidateQueries({ queryKey: ['invoices'] })
    } catch {
      toast.error('Failed to create invoice')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePay = async (invoiceID: string) => {
    if (!payAmount) return
    try {
      await api.post(`/invoices/${invoiceID}/pay`, { amount: parseFloat(payAmount) })
      setPayingID(null)
      setPayAmount('')
      qc.invalidateQueries({ queryKey: ['invoices'] })
    } catch {
      toast.error('Failed to record payment')
    }
  }

  if (isLoading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-text">Invoices</h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-primary hover:bg-primary-hover text-white font-medium rounded-full px-5 py-2.5 text-sm shadow-sm transition-colors duration-fast"
        >
          Create invoice
        </button>
      </div>

      {showCreate && (
        <div className="mt-6 bg-surface rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-text mb-4">New Invoice</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Member</label>
              <select
                value={memberID}
                onChange={(e) => setMemberID(e.target.value)}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast"
                required
              >
                <option value="">Select member...</option>
                {members?.map((m) => (
                  <option key={m.member_id} value={m.member_id}>
                    {m.user_name || m.member_code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Amount (Rp)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500000"
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Monthly membership fee"
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast"
              />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary hover:bg-primary-hover text-white font-medium rounded-full px-5 py-2.5 text-sm shadow-sm transition-colors duration-fast disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Invoice'}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="border border-border-strong text-text hover:bg-surface-alt rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-fast"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-6 bg-surface rounded-xl border border-border overflow-hidden">
        <table className="w-full">
          <thead className="bg-surface-alt border-b border-border">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Invoice #</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Member</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Amount</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Status</th>
              <th className="hidden md:table-cell text-left px-6 py-3 text-xs font-medium text-text-muted">Due Date</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices?.map((inv) => (
              <tr key={inv.invoice_id} className="hover:bg-surface-alt">
                <td className="px-6 py-4 text-sm font-mono text-text-muted">{inv.invoice_number}</td>
                <td className="px-6 py-4 text-sm font-medium text-text">
                  {inv.member_name || inv.member_code || '—'}
                </td>
                <td className="px-6 py-4 text-sm text-text">Rp {inv.amount.toLocaleString('id-ID')}</td>
                <td className="px-6 py-4">
                  <StatusBadge status={inv.status} />
                </td>
                <td className="hidden md:table-cell px-6 py-4 text-sm text-text-muted">
                  {inv.due_date ? new Date(inv.due_date).toLocaleDateString('id-ID') : '—'}
                </td>
                <td className="px-6 py-4">
                  {inv.status !== 'paid' && inv.status !== 'cancelled' && (
                    <>
                      {payingID === inv.invoice_id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={payAmount}
                            onChange={(e) => setPayAmount(e.target.value)}
                            placeholder="Amount"
                            className="w-24 px-2 py-1 border border-border-strong rounded text-xs"
                          />
                          <button
                            onClick={() => handlePay(inv.invoice_id)}
                            className="text-success hover:text-success text-xs font-medium"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => { setPayingID(null); setPayAmount('') }}
                            className="text-text-subtle hover:text-text text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setPayingID(inv.invoice_id); setPayAmount(String(inv.amount)) }}
                          className="text-success hover:text-success text-sm font-medium"
                        >
                          Record Payment
                        </button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
            {(!invoices || invoices.length === 0) && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                  No invoices yet. Create your first invoice to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
