import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { api } from '../api/client'
import { getAdmins } from '../api/admin'
import { useAuthStore } from '../store/authStore'
import StatusBadge from '../components/StatusBadge'
import Skeleton from '../components/Skeleton'

interface Invoice {
  invoice_id: string
  invoice_number: string
  amount: number
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  due_date?: string
  member_code?: string
  member_name?: string
}

interface PlatformStats {
  total_stores: number
  total_members: number
  total_revenue: number
  total_admins: number
}

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

function Summary({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface md:grid-cols-4 md:divide-y-0">
      {items.map((item) => (
        <div key={item.label} className="p-6">
          <dt className="text-sm text-text-muted">{item.label}</dt>
          <dd className="mt-1 text-2xl font-semibold text-text">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function SuperAdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: async (): Promise<PlatformStats> => {
      const res = await api.get('/admin/dashboard')
      const admins = await getAdmins()
      return { ...res.data, total_admins: admins.length }
    },
  })

  if (isLoading || !data) return <Skeleton className="h-28 w-full" />

  return (
    <>
      <Summary
        items={[
          { label: 'Stores', value: String(data.total_stores) },
          { label: 'Store admins', value: String(data.total_admins) },
          { label: 'Members', value: String(data.total_members) },
          { label: 'Revenue received', value: rupiah(data.total_revenue) },
        ]}
      />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/admins" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors duration-fast hover:bg-primary-hover">
          Manage admins
        </Link>
        <Link to="/stores" className="inline-flex items-center gap-2 rounded-full border border-border-strong px-5 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:bg-surface-alt">
          Manage stores
        </Link>
      </div>
    </>
  )
}

function InvoiceDashboard({ isMember }: { isMember: boolean }) {
  const { data: invoices, isLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: async () => (await api.get('/invoices')).data as Invoice[],
  })
  const { data: members } = useQuery({
    queryKey: ['members'],
    queryFn: async () => (await api.get('/members')).data as unknown[],
    enabled: !isMember,
  })

  if (isLoading || !invoices) return <Skeleton className="h-28 w-full" />

  const overdue = invoices.filter((i) => i.status === 'overdue')
  const outstanding = invoices
    .filter((i) => i.status === 'sent' || i.status === 'overdue')
    .reduce((sum, i) => sum + i.amount, 0)
  const paid = invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0)

  const summary = [
    ...(isMember ? [] : [{ label: 'Members', value: String(members?.length ?? 0) }]),
    { label: 'Outstanding', value: rupiah(outstanding) },
    { label: 'Overdue invoices', value: String(overdue.length) },
    { label: 'Paid invoices', value: rupiah(paid) },
  ]

  return (
    <>
      <Summary items={summary} />
      <section className="mt-8" aria-labelledby="attention-heading">
        <h2 id="attention-heading" className="text-xl font-semibold text-text">Needs attention</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface">
          {overdue.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-text-muted">
              No overdue invoices. Invoices past their due date will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {overdue.slice(0, 5).map((inv) => (
                <li key={inv.invoice_id} className="flex items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-text">{inv.invoice_number}</p>
                    <p className="text-sm text-text-muted">{inv.member_name || inv.member_code || 'Unassigned member'}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-text">{rupiah(inv.amount)}</span>
                    <StatusBadge status={inv.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Link
          to={isMember ? '/my-invoices' : '/invoices'}
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors duration-fast hover:text-primary-hover"
        >
          View all invoices
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </section>
    </>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()

  return (
    <div>
      <h1 className="text-3xl font-semibold text-text">Dashboard</h1>
      <p className="mt-1 text-text-muted">Signed in as {user?.name}</p>
      <div className="mt-8">
        {user?.role === 'super_admin' ? <SuperAdminDashboard /> : <InvoiceDashboard isMember={user?.role === 'member'} />}
      </div>
    </div>
  )
}
