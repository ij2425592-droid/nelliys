import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { DISHES } from '../content/menu.js'

/**
 * Scroll-driven cinematic walk-in (inspired by the L'Écrin demo):
 * one continuous forward dolly — street frontage → push through the
 * doorway → dining room → dish → your table → Tonight's Menu page.
 * The section is 400vh tall with a sticky viewport; scroll progress
 * drives every scene's scale/opacity/blur (damped with a lerp, so it
 * feels like a camera move and reverses when scrolling back up).
 * Reduced-motion visitors get a static exterior + menu instead.
 */

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const seg = (p, a, b) => clamp01((p - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t
const blur = (v) => `blur(${v.toFixed(1)}px)`

/**
 * Pure frame computation: given scroll progress 0..1, returns the
 * per-stage styles + caption opacities. Exported for tests.
 * Stages: 0 exterior, 1 interior, 2 dish, 3 table, 4 menu page.
 */
export function journeyFrame(p) {
  const extZoom = seg(p, 0, 0.22)
  const extRush = seg(p, 0.18, 0.27)
  const intIn = seg(p, 0.2, 0.28)
  const intZoom = seg(p, 0.28, 0.48)
  const dishIn = seg(p, 0.46, 0.54)
  const dishZoom = seg(p, 0.54, 0.66)
  const tableIn = seg(p, 0.63, 0.71)
  const tableZoom = seg(p, 0.71, 0.84)
  const darken = seg(p, 0.84, 1)
  const menuIn = seg(p, 0.82, 0.92)

  const stages = [
    {
      opacity: 1 - seg(p, 0.2, 0.27),
      transform: `scale(${(lerp(1.12, 1.5, extZoom) + extRush * 0.9).toFixed(3)})`,
      filter: blur(extRush * 10),
    },
    {
      opacity: intIn * (1 - seg(p, 0.46, 0.54)),
      transform: `scale(${lerp(1.18, 1.45, intZoom).toFixed(3)})`,
      filter: blur((1 - intIn) * 8),
    },
    {
      opacity: dishIn * (1 - seg(p, 0.64, 0.71)),
      transform: `scale(${lerp(1.25, 1.55, dishZoom).toFixed(3)})`,
      filter: blur((1 - dishIn) * 10),
    },
    {
      opacity: tableIn,
      transform: `scale(${lerp(1.12, 1.5, tableZoom).toFixed(3)})`,
      filter: `${blur((1 - tableIn) * 8)} brightness(${(1 - darken * 0.75).toFixed(3)})`,
    },
    {
      opacity: menuIn,
      transform: `scale(${lerp(1.05, 1, menuIn).toFixed(3)}) translateY(${((1 - menuIn) * 36).toFixed(1)}px)`,
      filter: 'none',
    },
  ]

  const cap = (a, b, c, d) => seg(p, a, b) * (1 - seg(p, c, d))
  const captions = [
    1 - seg(p, 0.05, 0.16),
    cap(0.28, 0.34, 0.42, 0.48),
    cap(0.56, 0.62, 0.66, 0.72),
    cap(0.74, 0.8, 0.86, 0.93),
  ]

  return { stages, captions, hint: 1 - seg(p, 0.01, 0.05) }
}

const SCENES = [
  {
    img: '/images/restaurant-exterior.jpg',
    position: '50% 30%',
    origin: '54% 64%',
    eyebrow: 'Bole Road · Kirkos · Addis Ababa',
    title: "Nelliy's",
    captionClass: 'journey__caption journey__caption--center',
  },
  {
    img: '/images/restaurant-interior.jpg',
    position: '50% 45%',
    origin: '38% 62%',
    eyebrow: 'Step inside',
    title: 'The Dining Room',
    captionClass: 'journey__caption',
  },
  {
    img: '/images/doro-wat.jpg',
    position: '50% 55%',
    origin: '50% 55%',
    eyebrow: 'From our kitchen',
    title: 'Slow-Simmered, Made Fresh',
    captionClass: 'journey__caption',
  },
  {
    img: '/images/restaurant-table.jpg',
    position: '50% 42%',
    origin: '44% 58%',
    eyebrow: 'Your table awaits',
    title: 'Take Your Seat',
    captionClass: 'journey__caption',
  },
]

function jumpTo(href) {
  document.querySelector(href)?.scrollIntoView?.({ behavior: 'instant' })
}

/** The "menu waiting on the table" panel — finale frame + static mode. */
function JourneyMenuPanel() {
  return (
    <div className="journey__menu">
      <p className="journey__eyebrow">At your table</p>
      <h2 className="journey__menu-title">
        Tonight&apos;s <em>Menu</em>
      </h2>
      <ul className="journey__dishes">
        {DISHES.map((d) => (
          <li key={d.id}>
            <span>{d.name}</span>
            <span className="journey__dots" aria-hidden="true" />
            <span className="journey__price">{d.price}</span>
          </li>
        ))}
      </ul>
      <p className="journey__menu-note">
        Fasting options, the coffee ceremony and the full spread await
        inside.
      </p>
      <div className="journey__menu-actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => jumpTo('#menu')}
        >
          Explore the full menu
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => jumpTo('#reserve')}
        >
          Reserve a table
        </button>
        <button
          type="button"
          className="journey__enter"
          onClick={() => jumpTo('#home')}
        >
          Enter Nelliy&apos;s →
        </button>
      </div>
    </div>
  )
}

export default function CinematicJourney() {
  const reduced = useReducedMotion()
  const sectionRef = useRef(null)
  const stageRefs = useRef([])
  const captionRefs = useRef([])
  const hintRef = useRef(null)

  // Damped scroll-progress loop: frames are written straight to the
  // DOM refs, so scrolling never re-renders React.
  useEffect(() => {
    if (reduced) return undefined
    let raf = 0
    let current = 0

    const apply = (p) => {
      const frame = journeyFrame(p)
      frame.stages.forEach((s, i) => {
        const el = stageRefs.current[i]
        if (!el) return
        el.style.opacity = String(s.opacity)
        el.style.transform = s.transform
        el.style.filter = s.filter
      })
      frame.captions.forEach((o, i) => {
        const el = captionRefs.current[i]
        if (el) el.style.opacity = String(o)
      })
      if (hintRef.current) hintRef.current.style.opacity = String(frame.hint)
    }

    const tick = () => {
      const el = sectionRef.current
      if (el && !document.hidden) {
        const r = el.getBoundingClientRect()
        const total = r.height - window.innerHeight
        const target = total > 0 ? clamp01(-r.top / total) : 0
        current += (target - current) * 0.09
        if (Math.abs(target - current) < 0.0001) current = target
        if (r.bottom > 0 && r.top < window.innerHeight) apply(current)
      }
      raf = window.requestAnimationFrame(tick)
    }

    apply(0)
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [reduced])

  if (reduced) {
    return (
      <section className="journey journey--static" aria-label="Welcome to Nelliy's">
        <div className="journey__static-hero">
          <img src="/images/restaurant-exterior.jpg" alt="" />
          <div className="journey__caption journey__caption--center journey__caption--static">
            <p className="journey__eyebrow">Bole Road · Kirkos · Addis Ababa</p>
            <p className="journey__title journey__title--hero">Nelliy&apos;s</p>
          </div>
        </div>
        <div className="journey__static-panel">
          <JourneyMenuPanel />
        </div>
      </section>
    )
  }

  return (
    <section className="journey" ref={sectionRef} aria-label="Walk in to Nelliy's">
      <p className="sr-only">
        Scroll to walk from the street through the entrance to your
        table, where tonight&apos;s menu is waiting.
      </p>
      <div className="journey__sticky">
        {SCENES.map((s, i) => (
          <div
            key={s.title}
            className="journey__stage"
            ref={(el) => {
              stageRefs.current[i] = el
            }}
            style={{ transformOrigin: s.origin, zIndex: i + 1, opacity: i === 0 ? 1 : 0 }}
            aria-hidden="true"
          >
            <img src={s.img} alt="" style={{ objectPosition: s.position }} />
          </div>
        ))}

        {/* Captions stay screen-fixed while the camera moves behind them. */}
        <div className="journey__captions" aria-hidden="true">
          {SCENES.map((s, i) => (
            <div
              key={s.title}
              className={s.captionClass}
              ref={(el) => {
                captionRefs.current[i] = el
              }}
            >
              <p className="journey__eyebrow">{s.eyebrow}</p>
              <p
                className={
                  i === 0 ? 'journey__title journey__title--hero' : 'journey__title'
                }
              >
                {s.title}
              </p>
            </div>
          ))}
        </div>

        <div
          className="journey__stage journey__stage--menu"
          ref={(el) => {
            stageRefs.current[4] = el
          }}
          style={{ zIndex: 6, opacity: 0 }}
        >
          <div className="journey__menu-wrap">
            <JourneyMenuPanel />
          </div>
        </div>

        <div className="journey__hint" ref={hintRef} aria-hidden="true">
          <span>Scroll to step inside</span>
          <span className="journey__hint-arrow">↓</span>
        </div>
      </div>
    </section>
  )
}
