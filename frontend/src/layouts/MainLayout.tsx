import { Outlet, Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import TopNav from '../components/TopNav'

export default function MainLayout() {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <Outlet />
      </main>
    </div>
  )
}
