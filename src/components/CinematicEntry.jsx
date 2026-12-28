import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { DISHES } from '../content/menu.js'

/**
 * Cinematic entrance: street → doorway → dining room → your table →
 * the menu waiting on it. Autoplays once per mount (skippable with the
 * Skip button or Escape; replayable from the footer). Scroll is locked
 * and the page sheet is inert while it plays. Reduced-motion visitors
 * land directly on the final "menu on the table" frame.
 *
 * Props: onFinish(targetHref?) — called when the visitor enters the
 * site; App hides the overlay and optionally scrolls to the target.
 */

const SCENES = [
  {
    img: '/images/restaurant-exterior.jpg',
    eyebrow: 'Bole Road · Kirkos · Addis Ababa',
    title: "Welcome to Nelliy's",
    position: '50% 30%',
    from: 'scale(1.18)',
    to: 'scale(1.05) translate(1.5%, -1%)',
  },
  {
    img: '/images/restaurant-interior.jpg',
    eyebrow: 'Step inside',
    title: 'The dining room',
    position: '50% 45%',
    from: 'scale(1.16)',
    to: 'scale(1.03) translate(-1%, 1%)',
  },
  {
    img: '/images/restaurant-table.jpg',
    eyebrow: 'Your table awaits',
    title: 'Take a seat',
    position: '50% 42%',
    from: 'scale(1.15)',
    to: 'scale(1.04) translate(0%, -1%)',
  },
  {
    // Finale reuses the table photo with a slower, tighter push-in.
    img: '/images/restaurant-table.jpg',
    eyebrow: 'At your table',
    title: "Tonight's menu",
    position: '50% 38%',
    from: 'scale(1.24)',
    to: 'scale(1.1) translate(0%, -1%)',
  },
]

/** Time each travelling scene holds before the camera moves on. */
const HOLD_MS = [4200, 3200, 3200]

const FINALE_DISHES = ['doro-wat', 'kitfo', 'beyaynetu', 'coffee']
  .map((id) => DISHES.find((d) => d.id === id))
  .filter(Boolean)

export default function CinematicEntry({ onFinish }) {
  const reduced = useReducedMotion()
  const [scene, setScene] = useState(() => (reduced ? 3 : 0))
  const [leaving, setLeaving] = useState(false)
  const skipRef = useRef(null)
  const menuHeadingRef = useRef(null)
  const finishRef = useRef(onFinish)
  finishRef.current = onFinish

  const finish = useCallback((target) => {
    setLeaving((was) => {
      if (was) return was
      window.setTimeout(() => finishRef.current?.(target), 620)
      return true
    })
  }, [])

  // Advance the camera; the finale stays until the guest chooses.
  useEffect(() => {
    if (reduced || scene >= 3 || leaving) return undefined
    const t = window.setTimeout(() => setScene((s) => s + 1), HOLD_MS[scene])
    return () => window.clearTimeout(t)
  }, [scene, reduced, leaving])

  // Lock scroll behind the overlay (the sheet is inert via App).
  useEffect(() => {
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.scrollTo({ top: 0, behavior: 'instant' })
    skipRef.current?.focus({ preventScroll: true })
    return () => {
      document.documentElement.style.overflow = prev
    }
  }, [])

  // Move focus to the menu panel when the camera arrives.
  useEffect(() => {
    if (scene === 3) menuHeadingRef.current?.focus({ preventScroll: true })
  }, [scene])

  // Escape skips the entrance.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') finish(undefined)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finish])

  return (
    <div
      className={`cine${leaving ? ' is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Cinematic entry to Nelliy's"
    >
      {SCENES.map((s, i) => (
        <div
          key={s.title}
          data-stage={i}
          className={`cine__stage${scene === i ? ' is-active' : ''}${
            scene > i ? ' is-passed' : ''
          }`}
          style={{
            '--from': s.from,
            '--to': s.to,
            zIndex: scene === i ? 3 : scene > i ? 2 : 1,
          }}
          aria-hidden="true"
        >
          <img src={s.img} alt="" style={{ objectPosition: s.position }} />
        </div>
      ))}

      <p className="sr-only" role="status">
        {scene < 3
          ? `${SCENES[scene].eyebrow}: ${SCENES[scene].title}.`
          : "You are at your table. Tonight's menu is ready — choose Explore the full menu, Reserve a table, or Enter Nelliy's."}
      </p>

      <div className="cine__topbar">
        <span className="cine__brand">
          Nelliy<i>&apos;s</i>
        </span>
        {scene < 3 && (
          <button
            ref={skipRef}
            type="button"
            className="cine__skip"
            onClick={() => finish(undefined)}
          >
            Skip intro →
          </button>
        )}
      </div>

      {scene < 3 && (
        <>
          <div className="cine__caption" key={scene}>
            <p className="cine__eyebrow">{SCENES[scene].eyebrow}</p>
            <p className="cine__title">{SCENES[scene].title}</p>
          </div>
          <div className="cine__progress" aria-hidden="true">
            {SCENES.map((s, i) => (
              <span
                key={s.title}
                className={i < scene ? 'is-done' : i === scene ? 'is-current' : undefined}
              />
            ))}
          </div>
        </>
      )}

      {scene === 3 && (
        <div className="cine__finale">
          <aside className="cine__menu" aria-label="Tonight's menu at your table">
            <p className="cine__eyebrow">At your table</p>
            <h2 className="cine__menu-title" ref={menuHeadingRef} tabIndex={-1}>
              Tonight&apos;s <em>Menu</em>
            </h2>
            <ul className="cine__dishes">
              {FINALE_DISHES.map((d) => (
                <li key={d.id}>
                  <span>{d.name}</span>
                  <span className="cine__dots" aria-hidden="true" />
                  <span className="cine__price">{d.price}</span>
                </li>
              ))}
            </ul>
            <p className="cine__menu-note">
              Fasting options, the full menu and the nightly coffee ceremony
              await inside.
            </p>
            <div className="cine__menu-actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => finish('#menu')}
              >
                Explore the full menu
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => finish('#reserve')}
              >
                Reserve a table
              </button>
              <button
                type="button"
                className="cine__enter"
                onClick={() => finish(undefined)}
              >
                Enter Nelliy&apos;s →
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
