const VARIANTS = {
  neutral: 'bg-white text-ink-soft border-line',
  signal: 'bg-signal-soft text-signal border-signal/30',
  teal: 'bg-teal-soft text-teal border-teal/30',
  brick: 'bg-brick-soft text-brick border-brick/30'
}

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${VARIANTS[variant] || VARIANTS.neutral} ${className}`}
    >
      {children}
    </span>
  )
}
