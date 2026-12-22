import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <p className="text-sm font-medium text-text-muted">Error 404</p>
      <h1 className="mt-2 text-3xl font-semibold text-text">This page doesn't exist</h1>
      <p className="mt-3 text-text-muted">The link may be mistyped or the page may have moved.</p>
      <div className="mt-8 flex gap-3">
        <Link
          to="/dashboard"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors duration-fast hover:bg-primary-hover"
        >
          Go to dashboard
        </Link>
        <Link
          to="/login"
          className="rounded-full border border-border-strong px-5 py-2.5 text-sm font-medium text-text transition-colors duration-fast hover:bg-surface-alt"
        >
          Sign in
        </Link>
      </div>
    </main>
  )
}
