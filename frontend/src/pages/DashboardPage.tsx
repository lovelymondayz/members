import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { getAdmins } from '../api/admin'
import type { AdminUser } from '../api/admin'
import { useAuthStore } from '../store/authStore'
import { byDueDate, daysLate, invoiceHolder, isUnpaid, rupiah } from '../lib/format'
import type { Invoice } from '../lib/format'
import CardShell, { CardChip } from '../components/CardShell'
import DueDate from '../components/DueDate'
import LoadError from '../components/LoadError'
import Skeleton from '../components/Skeleton'

interface PlatformStats {
  total_stores: number
  total_members: number
  total_revenue: number
  admins: AdminUser[]
}

interface Member {
  member_id: string
  member_code: string
  user_name?: string
  tier: string
  store_card_color?: string
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Platform owner: which stores exist, who runs them, and what has been paid. */
function PlatformDashboard() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: async (): Promise<PlatformStats> => {
      const res = await api.get('/admin/dashboard')
      const admins = await getAdmins()
      return { ...res.data, admins }
    },
  })

  if (isLoading) return <Skeleton className="h-64 w-full" label="Loading the dashboard" />
  if (error || !data) return <><h1 className="text-3xl font-semibold">Dashboard</h1><LoadError what="the dashboard" error={error} onRetry={refetch} /></>

  return (
    <>
      <h1 className="text-3xl font-semibold text-text md:text-4xl">
        {plural(data.total_members, 'member')} in {plural(data.total_stores, 'store')}
      </h1>
      <p className="mt-2 text-text-muted">
        {rupiah(data.total_revenue)} received in payments. {plural(data.admins.length, 'store admin')}.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/admins" className="btn btn-primary">Manage admins</Link>
        <Link to="/stores" className="btn btn-outline">Manage stores</Link>
      </div>

      <section className="mt-12" aria-labelledby="rack-heading">
        <h2 id="rack-heading" className="text-xl font-semibold text-text">Cards in circulation</h2>
        {data.admins.length === 0 ? (
          <p className="mt-2 text-text-muted">No stores yet. Add an admin to create their store and its card.</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.admins.map((a) => (
              <li key={a.user_id}>
                <CardShell
                  color={a.store_color}
                  face={<p className="break-words text-xl font-semibold">{a.store_name || 'No store'}</p>}
                  panel={
                    <>
                      <p className="break-words text-sm font-semibold">{a.name}</p>
                      <p className="break-all text-sm text-text-muted">{a.email}</p>
                    </>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

/** Store: the money still out, and whom to ask first. */
function StoreDashboard({ isMember }: { isMember: boolean }) {
  const { data: invoices, isLoading, error, refetch } = useQuery({
    queryKey: ['invoices'],
    queryFn: async () => (await api.get('/invoices')).data as Invoice[],
  })
  const { data: members } = useQuery({
    queryKey: ['members'],
    queryFn: async () => (await api.get('/members')).data as Member[],
    enabled: !isMember,
  })

  if (isLoading) return <Skeleton className="h-64 w-full" label="Loading the dashboard" />
  if (error || !invoices) return <><h1 className="text-3xl font-semibold">Dashboard</h1><LoadError what="invoices" error={error} onRetry={refetch} /></>

  const unpaid = invoices.filter(isUnpaid).sort(byDueDate)
  const late = unpaid.filter((i) => daysLate(i) > 0)
  const sum = (list: Invoice[]) => list.reduce((total, i) => total + i.amount, 0)
  const paid = invoices.filter((i) => i.status === 'paid')

  return (
    <>
      <h1 className="text-3xl font-semibold text-text md:text-4xl">
        {unpaid.length === 0 ? 'Nothing to collect' : <><span className="tabular-nums">{rupiah(sum(unpaid))}</span> to collect</>}
      </h1>
      <p className="mt-2 text-text-muted">
        {unpaid.length === 0
          ? 'Every invoice is paid or cancelled.'
          : `${plural(unpaid.length, 'unpaid invoice')}, ${late.length === 0 ? 'none past due' : `${late.length} past due`}.`}{' '}
        {rupiah(sum(paid))} paid so far.
      </p>

      <div className="mt-8 grid gap-12 lg:grid-cols-3">
        <section className="lg:col-span-2" aria-labelledby="collect-heading">
          <h2 id="collect-heading" className="text-xl font-semibold text-text">Collect first</h2>
          {unpaid.length === 0 ? (
            <p className="panel mt-4 p-6 text-text-muted">New invoices show up here, earliest due date first.</p>
          ) : (
            <ul className="panel mt-4 divide-y divide-border">
              {unpaid.slice(0, 5).map((inv) => (
                <li key={inv.invoice_id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-4 md:px-6">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="break-words font-semibold text-text">{invoiceHolder(inv)}</p>
                    <p className="break-words text-sm text-text-muted">{inv.invoice_number}</p>
                  </div>
                  <div className="md:text-right">
                    <p className="font-semibold tabular-nums text-text">{rupiah(inv.amount)}</p>
                    <DueDate invoice={inv} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link to={isMember ? '/my-invoices' : '/invoices'} className="btn btn-outline mt-4">All invoices</Link>
        </section>

        {!isMember && (
          <section aria-labelledby="members-heading">
            <h2 id="members-heading" className="text-xl font-semibold text-text">
              {members ? plural(members.length, 'member') : 'Members'}
            </h2>
            <ul className="mt-4">
              {members?.slice(-5).reverse().map((m) => (
                <li key={m.member_id}>
                  <Link
                    to={`/members/${m.member_id}/card`}
                    className="-mx-2 flex min-h-14 items-center gap-3 rounded-md px-2 py-2 transition-colors duration-fast hover:bg-surface-alt"
                  >
                    <CardChip color={m.store_card_color} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-text">{m.user_name || m.member_code}</span>
                      <span className="block truncate text-sm capitalize text-text-muted">{m.tier}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/members" className="btn btn-outline mt-4">All members</Link>
          </section>
        )}
      </div>
    </>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  if (user?.role === 'super_admin') return <PlatformDashboard />
  return <StoreDashboard isMember={user?.role === 'member'} />
}
