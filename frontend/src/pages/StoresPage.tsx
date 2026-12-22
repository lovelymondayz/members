import { useState, useEffect } from 'react'
import { getStores, updateStore, deleteStore, Store } from '../api/admin'
import { toast } from '../lib/toast'

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Store | null>(null)
  const [form, setForm] = useState({ name: '', address: '', phone: '', card_color_hex: '#1E40AF' })

  useEffect(() => { fetchStores() }, [])

  const fetchStores = async () => {
    try {
      const data = await getStores()
      setStores(data)
    } catch { toast.error('Failed to load stores') }
    finally { setLoading(false) }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    try {
      await updateStore(editing.store_id, form)
      setEditing(null)
      fetchStores()
    } catch { toast.error('Failed to update store') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this store and all its data (members, invoices)?')) return
    try { await deleteStore(id); fetchStores() }
    catch { toast.error('Failed to delete store') }
  }

  const openEdit = (s: Store) => {
    setEditing(s)
    setForm({ name: s.name, address: s.address || '', phone: s.phone || '', card_color_hex: s.card_color_hex })
  }

  if (loading) return <div className="p-6 text-text-muted">Loading...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-text">Stores</h1>

      {/* Edit Form */}
      {editing && (
        <form onSubmit={handleUpdate} className="bg-surface rounded-xl shadow-sm border p-6 space-y-4">
          <h3 className="font-semibold">Edit: {editing.name}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Store Name *</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Address</label>
              <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Phone</label>
              <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Card Color</label>
              <input type="color" value={form.card_color_hex} onChange={e => setForm({ ...form, card_color_hex: e.target.value })}
                className="w-full h-10 bg-surface border border-border rounded-lg px-2 py-1 cursor-pointer" />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-primary hover:bg-primary-hover text-white font-medium rounded-full px-5 py-2.5 text-sm shadow-sm transition-colors duration-fast">Save</button>
            <button type="button" onClick={() => setEditing(null)}
            className="px-2 py-2 border border-border-strong rounded-lg hover:bg-surface-alt text-sm">Cancel</button>
          </div>
        </form>
      )}

      {/* Stores Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stores.map(s => (
          <div key={s.store_id} className="bg-surface rounded-xl shadow-sm border p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold text-sm"
                  style={{ backgroundColor: s.card_color_hex }}>
                  {s.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-text">{s.name}</div>
                  <div className="text-xs text-text-muted font-mono">{s.store_id.slice(0, 8)}...</div>
                </div>
              </div>
            </div>
            {s.address && <p className="text-sm text-text-muted mb-1">📍 {s.address}</p>}
            {s.phone && <p className="text-sm text-text-muted mb-1">📞 {s.phone}</p>}
            <div className="flex items-center gap-2 mt-3">
              <span className="inline-block w-4 h-4 rounded-full border" style={{ backgroundColor: s.card_color_hex }} />
              <span className="text-xs text-text-muted">{s.card_color_hex}</span>
            </div>
            <div className="flex gap-2 mt-4 pt-3 border-t">
              <button onClick={() => openEdit(s)} className="text-primary hover:text-primary-hover text-sm font-medium">Edit</button>
              <button onClick={() => handleDelete(s.store_id)} className="text-danger hover:text-text text-sm font-medium">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {stores.length === 0 && (
        <div className="text-center text-text-subtle py-8">No stores yet.</div>
      )}
    </div>
  )
}
