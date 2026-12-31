import { Link } from 'react-router-dom'
import Mark from '../components/Mark'

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <Mark className="h-12 w-12 text-primary" />
      <h1 className="mt-6 text-3xl font-semibold text-text">This page doesn't exist</h1>
      <p className="mt-3 text-text-muted">The address may be mistyped, or the page has moved.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>
        <Link to="/login" className="btn btn-outline">Sign in</Link>
      </div>
    </main>
  )
}
