import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { api } from '../api/client'
import { toast } from '../lib/toast'
import MemberCard from '../components/MemberCard'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { setAuth, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  // Redirect if already logged in
  if (isAuthenticated) {
    navigate('/dashboard', { replace: true })
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/login', { email, password })
      setAuth(res.data.user, res.data.token)
      navigate('/dashboard', { replace: true })
    } catch {
      toast.error('Sign in failed. Check your email and password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="flex items-center justify-center px-4 py-12 md:px-8">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold text-text">Sign in to Members</h1>
          <p className="mt-2 text-text-muted">Manage your store's members and invoices.</p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-text">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-text transition-colors duration-fast placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-text">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-text transition-colors duration-fast placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors duration-fast hover:bg-primary-hover disabled:opacity-50"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </section>

      <section className="hidden items-center justify-center bg-surface-alt px-8 md:flex" aria-hidden="true">
        <div className="w-full max-w-sm">
          <MemberCard
            storeName="Your Store"
            holderName="Member Name"
            memberCode="M001"
            tier="standard"
            color="#4F46E5"
          />
          <p className="mt-4 text-sm text-text-muted">Every store issues cards in its own color. This is a sample layout.</p>
        </div>
      </section>
    </main>
  )
}
