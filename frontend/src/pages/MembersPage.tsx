import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import Skeleton from '../components/Skeleton'
import { api } from '../api/client'
import { getStores } from '../api/admin'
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
  const [code, setCode] = useState('')
  const [tier, setTier] = useState('standard')
  const [storeID, setStoreID] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isSuperAdmin = useAuthStore((s) => s.user?.role === 'super_admin')
  const qc = useQueryClient()
  const { data: members, isLoading } = useQuery({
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
      setCode('')
      setTier('standard')
      setShowCreate(false)
      qc.invalidateQueries({ queryKey: ['members'] })
    } catch {
      toast.error('Failed to create member')
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-text">Members</h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-primary hover:bg-primary-hover text-white font-medium rounded-full px-5 py-2.5 text-sm shadow-sm transition-colors duration-fast"
        >
          Add member
        </button>
      </div>

      {showCreate && (
        <div className="mt-6 bg-surface rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-text mb-4">New Member</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Member Code</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="M001"
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast"
              >
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="vip">VIP</option>
              </select>
            </div>
            {isSuperAdmin && (
              <div>
                <label htmlFor="member-store" className="block text-sm font-medium text-text mb-1">Store</label>
                <select id="member-store" value={storeID} onChange={(e) => setStoreID(e.target.value)} className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text" required>
                  <option value="">Select store...</option>
                  {stores?.map((s) => <option key={s.store_id} value={s.store_id}>{s.name}</option>)}
                </select>
              </div>
            )}
            <div className="flex items-end gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary hover:bg-primary-hover text-white font-medium rounded-full px-5 py-2.5 text-sm shadow-sm transition-colors duration-fast disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create'}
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
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Code</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Name</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Tier</th>
              <th className="hidden md:table-cell text-left px-6 py-3 text-xs font-medium text-text-muted">Joined</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-text-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members?.map((member) => (
              <tr key={member.member_id} className="hover:bg-surface-alt">
                <td className="px-6 py-4 text-sm font-mono text-text-muted">{member.member_code}</td>
                <td className="px-6 py-4 text-sm font-medium text-text">
                 {member.user_name || <span className="text-text-subtle">—</span>}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-subtle text-text capitalize">
                    {member.tier}
                  </span>
                </td>
                <td className="hidden md:table-cell px-6 py-4 text-sm text-text-muted">
                  {member.joined_at ? new Date(member.joined_at).toLocaleDateString('id-ID') : '—'}
                </td>
                <td className="px-6 py-4">
                  <Link
                    to={`/members/${member.member_id}/card`}
                    className="text-primary hover:text-primary-hover text-sm font-medium"
                  >
                    View Card
                  </Link>
                </td>
              </tr>
            ))}
            {(!members || members.length === 0) && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-text-muted">
                  No members yet. Add your first member to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
