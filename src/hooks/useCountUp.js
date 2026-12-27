import { useEffect, useRef, useState } from 'react'

/**
 * Animates 0 → target when `active` becomes true.
 * Honours prefers-reduced-motion by jumping straight to the final value.
 * Returns the current numeric value; format it with toFixed(decimals).
 */
export function useCountUp(target, active, decimals = 0, duration = 1400) {
  const [value, setValue] = useState(0)
  const raf = useRef(0)

  useEffect(() => {
    if (!active) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return
    }
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(target * eased)
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [target, active, duration])

  return Number(value).toFixed(decimals)
}
