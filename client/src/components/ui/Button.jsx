import { forwardRef } from 'react'

const VARIANTS = {
  primary: 'bg-navy text-white hover:bg-ink border-transparent',
  signal: 'bg-signal text-white hover:brightness-95 border-transparent',
  ghost: 'bg-transparent text-ink hover:bg-white border-line',
  danger: 'bg-white text-brick hover:bg-brick-soft border-brick/30'
}

const Button = forwardRef(function Button(
  { variant = 'primary', className = '', as: Comp = 'button', ...props },
  ref
) {
  return (
    <Comp
      ref={ref}
      className={`inline-flex items-center justify-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition-all active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
      {...props}
    />
  )
})

export default Button
