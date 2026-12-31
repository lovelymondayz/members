import { isAxiosError } from 'axios'
import { useAuthStore } from '../store/authStore'

interface LoadErrorProps {
  what: string
  error: unknown
  onRetry: () => void
}

/** Says what failed and offers the one action that can fix it. */
export default function LoadError({ what, error, onRetry }: LoadErrorProps) {
  const { user, logout } = useAuthStore()
  const status = isAxiosError(error) ? error.response?.status : undefined

  if (status === 401) {
    return (
      <Notice title="Your session has ended" text={`Sign in again to see ${what}.`}>
        <button type="button" onClick={logout} className="btn btn-primary">Sign in again</button>
      </Notice>
    )
  }
  if (status === 403) {
    return (
      <Notice
        title={`Your account can't open ${what}`}
        text={
          user?.role === 'member'
            ? 'Only store accounts can open this for now. Ask your store for your card and invoices.'
            : 'Ask the platform owner to check the role on your account.'
        }
      />
    )
  }
  return (
    <Notice title={`Couldn't load ${what}`} text="Check your connection, then try again.">
      <button type="button" onClick={onRetry} className="btn btn-primary">Try again</button>
    </Notice>
  )
}

function Notice({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div role="alert" className="panel mt-6 p-6">
      <p className="text-lg font-semibold text-text">{title}</p>
      <p className="mt-1 text-text-muted">{text}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
