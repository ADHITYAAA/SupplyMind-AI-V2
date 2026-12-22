export default function EntityCard({ label, title, subtitle, tone = 'ink', children }) {
  const toneClass = { ink: 'border-navy', signal: 'border-signal', teal: 'border-teal', brick: 'border-brick' }[tone]
  return (
    <div className={`rounded-lg border-2 bg-white px-4 py-3 ${toneClass}`}>
      <p className="text-[10px] font-medium uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-0.5 font-display text-sm font-semibold text-ink">{title}</p>
      {subtitle && <p className="text-xs text-ink-soft">{subtitle}</p>}
      {children}
    </div>
  )
}
