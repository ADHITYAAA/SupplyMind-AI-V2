import Button from './Button'

export default function ConfirmDialog({ open, title, description, confirmLabel = 'Delete', onConfirm, onCancel, loading }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4">
      <div className="w-full max-w-sm rounded-lg border border-line bg-white p-5 shadow-xl">
        <p className="font-display text-base font-semibold text-ink">{title}</p>
        {description && <p className="mt-1.5 text-sm text-ink-soft">{description}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
