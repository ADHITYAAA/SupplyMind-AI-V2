export default function Panel({ title, children, className = '' }) {
  return (
    <div className={`rounded-lg border border-line bg-white p-5 shadow-sm ${className}`}>
      {title && <p className="mb-3 font-display text-sm font-semibold text-ink">{title}</p>}
      {children}
    </div>
  )
}
