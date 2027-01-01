import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdmins, createAdmin, updateAdmin, deleteAdmin, AdminUser } from '../api/admin'
import { CardChip } from '../components/CardShell'
import LoadError from '../components/LoadError'
import MemberCard from '../components/MemberCard'
import Skeleton from '../components/Skeleton'
import StoreFields from '../components/StoreFields'
import type { StoreValues } from '../components/StoreFields'
import { toast } from '../lib/toast'

const EMPTY_ADMIN = { name: '', email: '', password: '' }
const EMPTY_STORE: StoreValues = { name: '', address: '', phone: '', card_color_hex: '#1E40AF' }

export default function AdminsPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [admin, setAdmin] = useState(EMPTY_ADMIN)
  const [store, setStore] = useState(EMPTY_STORE)
  const formHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => { fetchAdmins() }, [])
  // The form opens above the list, so take the reader there.
  useEffect(() => { if (editing) formHeading.current?.focus() }, [editing])

  const fetchAdmins = async () => {
    try {
      setAdmins(await getAdmins())
      setError(null)
    } catch (err) { setError(err) }
    finally { setLoading(false) }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
    setAdmin(EMPTY_ADMIN)
    setStore(EMPTY_STORE)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createAdmin({ ...admin, store_name: store.name, address: store.address, phone: store.phone, card_color_hex: store.card_color_hex })
      toast.success(`${admin.name} added`)
      closeForm()
      fetchAdmins()
    } catch { toast.error("Couldn't add the admin. Check that the email isn't already in use.") }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    try {
      await updateAdmin(editing.user_id, { name: admin.name, email: admin.email })
      toast.success(`${admin.name} saved`)
      closeForm()
      fetchAdmins()
    } catch { toast.error("Couldn't save the admin. Try again.") }
  }

  const handleDelete = async (a: AdminUser) => {
    if (!confirm(`Delete ${a.name} and their store? This can't be undone. The store's members and invoices stay in the database.`)) return
    try { await deleteAdmin(a.user_id); toast.success(`${a.name} deleted`); fetchAdmins() }
    catch { toast.error("Couldn't delete the admin. Try again.") }
  }

  const openEdit = (a: AdminUser) => {
    setEditing(a)
    setAdmin({ name: a.name, email: a.email, password: '' })
    setShowForm(false)
  }

  if (loading) return <Skeleton className="h-64 w-full" label="Loading admins" />

  const open = showForm || editing !== null

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-text">Store admins</h1>
        <button type="button" onClick={() => { const next = !open; closeForm(); setShowForm(next) }} aria-expanded={open} className="btn btn-primary">
          {open ? 'Close form' : 'Add admin'}
        </button>
      </div>

      {error ? <LoadError what="admins" error={error} onRetry={fetchAdmins} /> : null}

      {open && (
        <form onSubmit={editing ? handleUpdate : handleCreate} className={`panel mt-6 grid gap-8 p-4 md:p-6 ${editing ? 'max-w-lg' : 'md:grid-cols-2'}`}>
          <div className="space-y-4">
            <h2 ref={formHeading} tabIndex={-1} className="break-words text-xl font-semibold text-text">
              {editing ? `Edit ${editing.name}` : 'New admin and store'}
            </h2>
            <div>
              <label htmlFor="admin-name" className="mb-1 block text-sm font-semibold">Admin name</label>
              <input id="admin-name" type="text" value={admin.name} onChange={(e) => setAdmin({ ...admin, name: e.target.value })} className="field" autoComplete="off" required />
            </div>
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-sm font-semibold">Email</label>
              <input id="admin-email" type="email" value={admin.email} onChange={(e) => setAdmin({ ...admin, email: e.target.value })} className="field" autoComplete="off" required />
            </div>
            {!editing && (
              <div>
                <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold">Password (optional)</label>
                <input id="admin-password" type="text" value={admin.password} onChange={(e) => setAdmin({ ...admin, password: e.target.value })} className="field" autoComplete="off" aria-describedby="admin-password-hint" />
                <p id="admin-password-hint" className="mt-1 text-sm text-text-muted">
                  Set one and pass it on. If you leave this empty, a random password is set that nobody gets to see.
                </p>
              </div>
            )}
            {editing ? (
              <p className="text-sm text-text-muted">
                To change the store's name, address or card, go to <Link to="/stores" className="font-semibold text-primary underline">Stores</Link>.
              </p>
            ) : (
              <StoreFields values={store} onChange={setStore} nameHint="Left empty, the store is named after the admin." />
            )}
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn btn-primary">{editing ? 'Save admin' : 'Add admin'}</button>
              <button type="button" onClick={closeForm} className="btn btn-outline">Cancel</button>
            </div>
          </div>
          {!editing && (
            <div className="w-full max-w-md self-center" aria-hidden="true">
              <MemberCard
                storeName={store.name || (admin.name ? `${admin.name}'s Store` : 'Store name')}
                holderName="Member name"
                memberCode="M001"
                tier="Standard"
                color={store.card_color_hex}
              />
            </div>
          )}
        </form>
      )}

      {!error && admins.length === 0 && (
        <p className="panel mt-6 p-6 text-text-muted">No admins yet. Adding one also creates their store.</p>
      )}

      {admins.length > 0 && (
        <ul className="panel mt-6 divide-y divide-border">
          {admins.map((a) => (
            <li key={a.user_id} className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:gap-6 md:px-6">
              <div className="min-w-0 md:flex-1">
                <p className="break-words font-semibold text-text">{a.name}</p>
                <p className="break-all text-sm text-text-muted">{a.email}</p>
              </div>
              <div className="flex min-w-0 items-start gap-3 md:flex-1">
                <CardChip color={a.store_color} />
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-text">{a.store_name || 'No store'}</p>
                  {a.store_address && <p className="break-words text-sm text-text-muted">{a.store_address}</p>}
                  {a.store_phone && <p className="break-words text-sm text-text-muted">{a.store_phone}</p>}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => openEdit(a)} aria-label={`Edit ${a.name}`} className="btn btn-outline">Edit</button>
                <button type="button" onClick={() => handleDelete(a)} aria-label={`Delete ${a.name}`} className="btn btn-quiet">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
