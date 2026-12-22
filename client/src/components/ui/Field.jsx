export function TextField({ label, className = '', ...props }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-medium text-ink">{label}</span>
      <input
        className="rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-signal"
        {...props}
      />
    </label>
  )
}

export function SelectField({ label, options, className = '', ...props }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-medium text-ink">{label}</span>
      <select
        className="rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-signal"
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value ?? opt} value={opt.value ?? opt}>
            {opt.label ?? opt}
          </option>
        ))}
      </select>
    </label>
  )
}

export function TextAreaField({ label, className = '', ...props }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-medium text-ink">{label}</span>
      <textarea
        rows={3}
        className="rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-signal"
        {...props}
      />
    </label>
  )
}
