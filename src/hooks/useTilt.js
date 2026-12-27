import { useEffect, useRef } from 'react'

/**
 * 3D pointer tilt. Attaches to an element and writes --rx / --ry (degrees)
 * and --mx / --my (%) custom properties. Only runs on fine pointers with
 * motion allowed, so touch users and reduced-motion users are unaffected.
 */
export function useTilt(maxDeg = 7) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (reduced.matches || !fine.matches) return

    let raf = 0
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--rx', `${(-py * maxDeg * 2).toFixed(2)}deg`)
        el.style.setProperty('--ry', `${(px * maxDeg * 2).toFixed(2)}deg`)
        el.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`)
        el.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`)
      })
    }
    const onLeave = () => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [maxDeg])

  return ref
}
