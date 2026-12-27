import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Desktop-only glow cursor: a precise dot plus a trailing ring that
 * grows over interactive elements. Hidden until the first pointer move,
 * never shown on touch devices or for reduced-motion users.
 */
export default function Cursor() {
  const reduced = useReducedMotion()
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    if (reduced) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!fine.matches) return
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let x = 0
    let y = 0
    let rx = 0
    let ry = 0
    let raf = 0
    let shown = false

    const onMove = (e) => {
      x = e.clientX
      y = e.clientY
      if (!shown) {
        shown = true
        dot.style.opacity = '1'
        ring.style.opacity = '1'
      }
      const target = e.target instanceof Element ? e.target : null
      const interactive = target?.closest('a, button, input, select, textarea, [role="button"]')
      ring.classList.toggle('cursor__ring--active', Boolean(interactive))
    }

    const loop = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      dot.style.transform = `translate(${x}px, ${y}px)`
      ring.style.transform = `translate(${rx}px, ${ry}px)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [reduced])

  if (reduced) return null

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={dotRef} className="cursor__dot" />
      <div ref={ringRef} className="cursor__ring" />
    </div>
  )
}
