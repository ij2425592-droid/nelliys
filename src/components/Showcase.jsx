import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { DISHES } from '../content/menu.js'

const RADIUS = 300
// Six faces keep the ring evenly spaced; Injera Firfir stays in the menu grid.
const RING_DISHES = DISHES.filter((d) => d.id !== 'firfir').slice(0, 6)

/**
 * Scroll-driven 3D ring of real dish photos — "scroll to turn the table".
 * Decorative (aria-hidden): every dish is already listed in the menu.
 * Rendered only on wide screens with motion allowed.
 */
export default function Showcase() {
  const reduced = useReducedMotion()
  const wrapRef = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)')
    const apply = () => setEnabled(mq.matches && !reduced)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [reduced])

  useEffect(() => {
    if (!enabled) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = wrapRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const total = rect.height - window.innerHeight
        const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0
        setProgress(p)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="showcase" ref={wrapRef} aria-hidden="true">
      <div className="showcase__sticky">
        <p className="showcase__cue">Scroll to turn the table</p>
        <div className="showcase__stage">
          <div
            className="showcase__ring"
            style={{ transform: `translateZ(-${RADIUS}px) rotateY(${progress * 360}deg)` }}
          >
            {RING_DISHES.map((d, i) => (
              <figure
                key={d.id}
                className="showcase__face"
                style={{ transform: `rotateY(${i * (360 / RING_DISHES.length)}deg) translateZ(${RADIUS}px)` }}
              >
                <img src={d.img} alt="" width="300" height="220" loading="lazy" />
                <figcaption>{d.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <p className="showcase__progress" aria-hidden="true">
          {String(Math.round(progress * 100)).padStart(3, '0')}%
        </p>
      </div>
    </div>
  )
}
