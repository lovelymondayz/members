import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { useToastStore } from '../lib/toast'

const looks = {
  success: { icon: CircleCheck, border: 'border-success' },
  error: { icon: CircleAlert, border: 'border-danger' },
  info: { icon: Info, border: 'border-border-strong' },
} as const

export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  return (
    <div className="no-print fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2" role="status" aria-live="polite">
      {toasts.map((t) => {
        const { icon: Icon, border } = looks[t.type]
        return (
          <div key={t.id} className={`flex max-w-sm items-center gap-3 rounded-lg border bg-surface px-4 py-3 text-sm text-text shadow-md ${border}`}>
            <Icon size={20} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
            {t.message}
          </div>
        )
      })}
    </div>
  )
}
