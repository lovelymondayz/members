import { Outlet, Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import TopNav from '../components/TopNav'

export default function MainLayout() {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen">
      <a href="#main" className="skip btn btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50">
        Skip to content
      </a>
      <TopNav />
      <main id="main" tabIndex={-1} className="print-area mx-auto max-w-6xl px-4 py-8 focus:outline-none focus-visible:ring-0 md:px-8 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}
