import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import Skeleton from '../components/Skeleton'
import LoadError from '../components/LoadError'
import MemberCard from '../components/MemberCard'
import { CardChip } from '../components/CardShell'
import { api } from '../api/client'
import { getStores } from '../api/admin'
import { shortDate } from '../lib/format'
import { toast } from '../lib/toast'
import { useAuthStore } from '../store/authStore'

interface Member {
  member_id: string
  user_id?: string
  user_name?: string
  member_code: string
  tier: string
  store_id: string
  joined_at?: string
  store_name?: string
  store_card_color?: string
}

export default function MembersPage() {
  const [showCreate, setShowCreate] = useState(false)
  const [search, setSearch] = useState('')
  const [code, setCode] = useState('')
  const [tier, setTier] = useState('standard')
  const [storeID, setStoreID] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'super_admin')
  const qc = useQueryClient()
  const { data: members, isLoading, error, refetch } = useQuery({
    queryKey: ['members'],
    queryFn: async () => {
      const res = await api.get('/members')
      return res.data as Member[]
    },
  })

  // A super admin has no store of their own, so the API needs to be told which one.
  const { data: stores } = useQuery({ queryKey: ['stores'], queryFn: getStores, enabled: isSuperAdmin })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/members', { member_code: code, tier, ...(isSuperAdmin ? { store_id: storeID } : {}) })
      toast.success(`Member ${code} added`)
      setCode('')
      setTier('standard')
      setShowCreate(false)
      qc.invalidateQueries({ queryKey: ['members'] })
    } catch {
      toast.error("Couldn't add the member. Check that the code isn't already in use.")
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) return <Skeleton className="h-64 w-full" label="Loading members" />

  const heading = <h1 className="text-3xl font-semibold text-text">Members</h1>
  if (error || !members) return <>{heading}<LoadError what="members" error={error} onRetry={refetch} /></>

  const term = search.trim().toLowerCase()
  const shown = members.filter((m) => `${m.member_code} ${m.user_name ?? ''}`.toLowerCase().includes(term))
  const ownStore = members[0]
  const previewStore = isSuperAdmin
    ? stores?.find((s) => s.store_id === storeID)
    : { name: ownStore?.store_name ?? 'Your store', card_color_hex: ownStore?.store_card_color ?? '' }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        {heading}
        <button type="button" onClick={() => setShowCreate(!showCreate)} aria-expanded={showCreate} className="btn btn-primary no-print">
          {showCreate ? 'Close form' : 'Add member'}
        </button>
      </div>

      {showCreate && (
        <section className="panel no-print mt-6 grid gap-8 p-4 md:grid-cols-2 md:p-6" aria-labelledby="new-member">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 id="new-member" className="text-xl font-semibold text-text">New member</h2>
            {isSuperAdmin && (
              <div>
                <label htmlFor="member-store" className="mb-1 block text-sm font-semibold">Store</label>
                <select id="member-store" value={storeID} onChange={(e) => setStoreID(e.target.value)} className="field" required>
                  <option value="">Choose a store</option>
                  {stores?.map((s) => <option key={s.store_id} value={s.store_id}>{s.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <label htmlFor="member-code" className="mb-1 block text-sm font-semibold">Member code</label>
              <input id="member-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="M001" autoComplete="off" className="field" aria-describedby="member-code-hint" required />
              <p id="member-code-hint" className="mt-1 text-sm text-text-muted">The QR code on the card holds this code.</p>
            </div>
            <div>
              <label htmlFor="member-tier" className="mb-1 block text-sm font-semibold">Tier</label>
              <select id="member-tier" value={tier} onChange={(e) => setTier(e.target.value)} className="field">
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="vip">VIP</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={submitting} className="btn btn-primary">{submitting ? 'Adding…' : 'Add member'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn btn-outline">Cancel</button>
            </div>
          </form>
          <div className="w-full max-w-md self-center" aria-hidden="true">
            <MemberCard
              storeName={previewStore?.name ?? 'Choose a store'}
              memberCode={code || 'M001'}
              tier={tier}
              color={previewStore?.card_color_hex ?? ''}
            />
          </div>
        </section>
      )}

      {members.length === 0 ? (
        <div className="panel mt-6 p-6">
          <p className="text-lg font-semibold text-text">No members yet</p>
          <p className="mt-1 text-text-muted">Add a member with a code and a tier. Their card is ready to print straight away.</p>
        </div>
      ) : (
        <>
          <div className="no-print mt-6 max-w-sm">
            <label htmlFor="member-search" className="mb-1 block text-sm font-semibold">Find by code or name</label>
            <input id="member-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="field" />
          </div>
          <p className="mt-4 text-sm text-text-muted" role="status">
            {term ? `${shown.length} of ${members.length} members match` : `${members.length} ${members.length === 1 ? 'member' : 'members'}`}
          </p>
          {shown.length > 0 && (
            <ul className="panel mt-2 divide-y divide-border overflow-hidden">
              {shown.map((m) => (
                <li key={m.member_id}>
                  <Link
                    to={`/members/${m.member_id}/card`}
                    className="flex items-center gap-4 px-4 py-4 transition-colors duration-fast hover:bg-surface-alt focus-visible:ring-inset focus-visible:ring-offset-0 md:px-6"
                  >
                    <CardChip color={m.store_card_color} />
                    <span className="min-w-0 flex-1 md:flex md:items-baseline md:gap-6">
                      <span className="block break-words font-semibold tabular-nums text-text md:w-48 md:shrink-0">{m.member_code}</span>
                      <span className="block min-w-0 break-words text-sm text-text md:flex-1">{m.user_name || <span className="text-text-muted">No name</span>}</span>
                      <span className="block text-sm capitalize text-text-muted md:w-20">{m.tier}</span>
                      <span className="hidden text-sm text-text-muted lg:block lg:w-40">{m.joined_at ? `Joined ${shortDate(m.joined_at)}` : 'No join date'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      <span className="sr-only sm:not-sr-only">View card</span>
                      <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}
