import { useEffect } from 'react'
import { useNotifications } from '../../context/NotificationContext'

export default function ToastHost() {
  const { toast, dismissToast } = useNotifications()

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(dismissToast, 5000)
    return () => clearTimeout(timer)
  }, [toast, dismissToast])

  if (!toast) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 rounded-lg border border-line bg-white p-4 shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-ink">{toast.title}</p>
          <p className="mt-0.5 text-xs text-ink-soft">{toast.message}</p>
        </div>
        <button onClick={dismissToast} className="text-ink-faint hover:text-ink" aria-label="Dismiss">
          ×
        </button>
      </div>
    </div>
  )
}
