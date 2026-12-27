import { useEffect, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Short brand preloader with a percentage counter (once per session).
 * Skipped entirely for prefers-reduced-motion users.
 */
export default function Preloader() {
  const reduced = useReducedMotion()
  const [count, setCount] = useState(0)
  const [gone, setGone] = useState(() => {
    try {
      return window.sessionStorage.getItem('nelliys-seen') === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (gone || reduced) return
    let n = 0
    const tick = setInterval(() => {
      n = Math.min(100, n + Math.ceil(Math.random() * 9) + 4)
      setCount(n)
      if (n >= 100) {
        clearInterval(tick)
        setTimeout(() => {
          try {
            window.sessionStorage.setItem('nelliys-seen', '1')
          } catch {
            /* private mode — just move on */
          }
          setGone(true)
        }, 250)
      }
    }, 45)
    return () => clearInterval(tick)
  }, [gone, reduced])

  if (gone || reduced) return null

  return (
    <div className={`preloader ${count >= 100 ? 'preloader--done' : ''}`} aria-hidden="true">
      <div className="preloader__mark">
        Nelliy<i>&apos;s</i>
      </div>
      <div className="preloader__bar">
        <span style={{ width: `${count}%` }} />
      </div>
      <div className="preloader__count">{count}%</div>
    </div>
  )
}
