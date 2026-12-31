import { useEffect, useRef, useState } from 'react'
import { MapPin, Phone } from 'lucide-react'
import { getStores, updateStore, deleteStore, Store } from '../api/admin'
import CardShell from '../components/CardShell'
import LoadError from '../components/LoadError'
import MemberCard from '../components/MemberCard'
import Skeleton from '../components/Skeleton'
import StoreFields from '../components/StoreFields'
import type { StoreValues } from '../components/StoreFields'
import { toast } from '../lib/toast'

const EMPTY: StoreValues = { name: '', address: '', phone: '', card_color_hex: '#1E40AF' }

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [editing, setEditing] = useState<Store | null>(null)
  const [form, setForm] = useState<StoreValues>(EMPTY)
  const formHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => { fetchStores() }, [])
  // The form opens above the list, so take the reader there.
  useEffect(() => { if (editing) formHeading.current?.focus() }, [editing])

  const fetchStores = async () => {
    try {
      setStores(await getStores())
      setError(null)
    } catch (err) { setError(err) }
    finally { setLoading(false) }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    try {
      await updateStore(editing.store_id, { ...form })
      toast.success(`${form.name} saved`)
      setEditing(null)
      fetchStores()
    } catch { toast.error("Couldn't save the store. Try again.") }
  }

  const handleDelete = async (s: Store) => {
    if (!confirm(`Delete ${s.name} and all its members and invoices? This can't be undone.`)) return
    try { await deleteStore(s.store_id); toast.success(`${s.name} deleted`); fetchStores() }
    catch { toast.error("Couldn't delete the store. Try again.") }
  }

  const openEdit = (s: Store) => {
    setEditing(s)
    setForm({ name: s.name, address: s.address || '', phone: s.phone || '', card_color_hex: s.card_color_hex })
  }

  if (loading) return <Skeleton className="h-64 w-full" label="Loading stores" />

  return (
    <>
      <h1 className="text-3xl font-semibold text-text">Stores</h1>
      <p className="mt-2 text-text-muted">Each store has one card design. Its colour and name appear on every member's card.</p>

      {error ? <LoadError what="stores" error={error} onRetry={fetchStores} /> : null}

      {editing && (
        <form onSubmit={handleUpdate} className="panel mt-6 grid gap-8 p-4 md:grid-cols-2 md:p-6">
          <div className="space-y-4">
            <h2 ref={formHeading} tabIndex={-1} className="break-words text-xl font-semibold text-text">Edit {editing.name}</h2>
            <StoreFields values={form} onChange={setForm} nameRequired />
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn btn-primary">Save store</button>
              <button type="button" onClick={() => setEditing(null)} className="btn btn-outline">Cancel</button>
            </div>
          </div>
          <div className="w-full max-w-md self-center" aria-hidden="true">
            <MemberCard storeName={form.name || 'Store name'} holderName="Member name" memberCode="M001" tier="Standard" color={form.card_color_hex} />
          </div>
        </form>
      )}

      {!error && stores.length === 0 && (
        <p className="panel mt-6 p-6 text-text-muted">No stores yet. A store is created with its admin, on the Admins page.</p>
      )}

      <ul className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {stores.map((s) => (
          <li key={s.store_id} className="flex flex-col">
            <CardShell
              color={s.card_color_hex}
              face={<h2 className="break-words text-xl font-semibold">{s.name}</h2>}
              panel={
                <dl className="space-y-1 text-sm">
                  <div className="flex gap-2">
                    <dt><MapPin size={20} strokeWidth={1.5} aria-label="Address" /></dt>
                    <dd className="min-w-0 break-words">{s.address || <span className="text-text-muted">No address</span>}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt><Phone size={20} strokeWidth={1.5} aria-label="Phone" /></dt>
                    <dd className="min-w-0 break-words">{s.phone || <span className="text-text-muted">No phone</span>}</dd>
                  </div>
                </dl>
              }
            />
            <div className="mt-2 flex items-center gap-2">
              <button type="button" onClick={() => openEdit(s)} aria-label={`Edit ${s.name}`} className="btn btn-outline">Edit</button>
              <button type="button" onClick={() => handleDelete(s)} aria-label={`Delete ${s.name}`} className="btn btn-quiet">Delete</button>
              <span className="ml-auto text-sm uppercase tabular-nums text-text-muted">{s.card_color_hex}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
