import { useState, useEffect } from 'react'
import { getAdmins, createAdmin, updateAdmin, deleteAdmin, AdminUser } from '../api/admin'
import { toast } from '../lib/toast'

export default function AdminsPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    store_name: '', address: '', phone: '', card_color_hex: '#1E40AF',
  })

  useEffect(() => { fetchAdmins() }, [])

  const fetchAdmins = async () => {
    try {
      const data = await getAdmins()
      setAdmins(data)
    } catch { toast.error('Failed to load admins') }
    finally { setLoading(false) }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createAdmin(form)
      setShowForm(false)
      setForm({ name: '', email: '', password: '', store_name: '', address: '', phone: '', card_color_hex: '#1E40AF' })
      fetchAdmins()
    } catch { toast.error('Failed to create admin') }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    try {
      await updateAdmin(editing.user_id, { name: form.name, email: form.email })
      setEditing(null)
      setForm({ name: '', email: '', password: '', store_name: '', address: '', phone: '', card_color_hex: '#1E40AF' })
      fetchAdmins()
    } catch { toast.error('Failed to update admin') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this admin and their store?')) return
    try { await deleteAdmin(id); fetchAdmins() }
    catch { toast.error('Failed to delete admin') }
  }

  const openEdit = (a: AdminUser) => {
    setEditing(a)
    setForm({ name: a.name, email: a.email, password: '', store_name: a.store_name, address: a.store_address, phone: a.store_phone, card_color_hex: a.store_color })
    setShowForm(false)
  }

  if (loading) return <div className="p-6 text-text-muted">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-text">Store Admins</h1>
        <button
          onClick={() => { setEditing(null); setShowForm(!showForm); setForm({ name: '', email: '', password: '', store_name: '', address: '', phone: '', card_color_hex: '#1E40AF' }) }}
          className="bg-primary hover:bg-primary-hover text-white font-medium rounded-full px-5 py-2.5 text-sm shadow-sm transition-colors duration-fast"
        >
          {showForm ? 'Cancel' : '+ Add Admin'}
        </button>
      </div>

      {/* Create / Edit Form */}
      {(showForm || editing) && (
        <form onSubmit={editing ? handleUpdate : handleCreate} className="bg-surface rounded-xl shadow-sm border p-6 space-y-4">
          <h3 className="font-semibold">{editing ? 'Edit Admin' : 'Create New Admin'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Admin Name *</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Email *</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast" required />
            </div>
            {!editing && (
              <div>
                <label className="block text-sm font-medium text-text mb-1">Password <span className="text-text-subtle">(optional, random if empty)</span></label>
                <input type="text" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast" placeholder="Random if empty" />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-text mb-1">Store Name</label>
              <input type="text" value={form.store_name} onChange={e => setForm({ ...form, store_name: e.target.value })}
                className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle transition-colors duration-fast" placeholder="Auto-generated" />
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
            <button type="submit" className="bg-primary hover:bg-primary-hover text-white font-medium rounded-full px-5 py-2.5 text-sm shadow-sm transition-colors duration-fast">
              {editing ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={() => { setEditing(null); setShowForm(false) }}
              className="px-6 py-2 border border-border-strong rounded-lg hover:bg-surface-alt text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Admins Table */}
      <div className="bg-surface rounded-xl shadow-sm border overflow-hidden">
        {admins.length === 0 ? (
          <div className="p-8 text-center text-text-subtle">No admins yet. Create one above.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-surface-alt">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase">Admin</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase">Store</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase">Address</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase">Phone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase">Color</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {admins.map(a => (
                <tr key={a.user_id} className="hover:bg-surface-alt">
                  <td className="px-4 py-3">
                    <div className="font-medium text-text">{a.name}</div>
                    <div className="text-sm text-text-muted">{a.email}</div>
                  </td>
                  <td className="px-4 py-3 text-text">{a.store_name || '—'}</td>
                  <td className="px-4 py-3 text-text-muted text-sm">{a.store_address || '—'}</td>
                  <td className="px-4 py-3 text-text-muted text-sm">{a.store_phone || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block w-5 h-5 rounded-full border" style={{ backgroundColor: a.store_color || '#1E40AF' }} />
                    <span className="ml-1 text-xs text-text-muted">{a.store_color || ''}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(a)} className="text-primary hover:text-primary-hover text-sm font-medium mr-3">Edit</button>
                    <button onClick={() => handleDelete(a.user_id)} className="text-danger hover:text-text text-sm font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
