import { useEffect, useRef, useState } from 'react'

/*
  Animates a numeric value counting up from 0 to `target` using an
  ease-out curve. Non-numeric values (e.g. pre-formatted currency
  strings) pass through unchanged.
*/
export function useCountUp(target, duration = 600) {
  const [value, setValue] = useState(typeof target === 'number' ? 0 : target)
  const startRef = useRef(null)

  useEffect(() => {
    if (typeof target !== 'number') {
      setValue(target)
      return
    }

    let raf
    startRef.current = null

    function step(ts) {
      if (!startRef.current) startRef.current = ts
      const progress = Math.min((ts - startRef.current) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(target * eased))
      if (progress < 1) raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return value
}
