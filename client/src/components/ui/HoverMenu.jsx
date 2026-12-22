import { useEffect, useRef, useState } from 'react'

/*
  A menu that opens on hover (closing after a short delay so it
  doesn't snap shut when the cursor crosses the gap to the panel),
  still supports click-to-toggle for touch/accessibility, and closes
  when clicking anywhere outside it.
*/
export default function HoverMenu({ trigger, children, align = 'right', width = 'w-56' }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const closeTimer = useRef(null)

  function openNow() {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }

  function closeWithDelay() {
    closeTimer.current = setTimeout(() => setOpen(false), 150)
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <div ref={containerRef} className="relative" onMouseEnter={openNow} onMouseLeave={closeWithDelay}>
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          className={`absolute z-20 mt-2 ${width} ${align === 'right' ? 'right-0' : 'left-0'}`}
          onMouseEnter={openNow}
          onMouseLeave={closeWithDelay}
        >
          {children}
        </div>
      )}
    </div>
  )
}
