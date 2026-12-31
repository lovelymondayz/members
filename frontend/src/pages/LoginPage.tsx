import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { api } from '../api/client'
import MemberCard from '../components/MemberCard'
import Mark from '../components/Mark'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { setAuth, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/login', { email, password })
      setAuth(res.data.user, res.data.token)
      navigate('/dashboard', { replace: true })
    } catch {
      setError('Sign in failed. Check your email and password, then try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-primary md:grid md:grid-cols-2">
      <section className="px-4 pt-8 text-white md:flex md:flex-col md:justify-center md:px-8 md:py-12">
        <div className="mx-auto w-full max-w-md">
          <p className="flex items-center gap-2 text-lg font-semibold">
            <Mark />
            Members
          </p>
          <p className="mt-6 text-2xl font-semibold md:text-4xl">Membership cards and invoices for your store.</p>
          {/* On a phone the card sits tucked behind the form, like in a sleeve. */}
          <div className="mt-6 h-24 overflow-hidden md:mt-12 md:h-auto" aria-hidden="true">
            <MemberCard storeName="Your store" holderName="Member name" memberCode="M001" tier="Standard" color="#E6EFF2" />
          </div>
        </div>
      </section>

      <section className="flex flex-1 justify-center bg-bg px-4 py-8 md:items-center md:px-8">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold text-text">Sign in</h1>
          <p className="mt-2 text-text-muted">Use the email your account was created with.</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {error && (
              <p role="alert" className="rounded-md border border-danger bg-danger-subtle px-4 py-3 text-sm text-text">{error}</p>
            )}
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" required />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-semibold">Password</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" required />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}
