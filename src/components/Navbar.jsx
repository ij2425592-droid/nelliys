import { useEffect, useRef, useState } from 'react'
import MenuOverlay from './MenuOverlay.jsx'

/**
 * Fixed glass navbar: MENU pill on the left (opens the full-screen
 * overlay menu — see MenuOverlay.jsx), logo link, Reserve CTA right.
 * The overlay owns Escape/focus-trap/scroll-lock; this file only owns
 * the scrolled background state and the open flag.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)

  // Scroll state — checked once on load too (review fix).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
        <div className="nav__left">
          <button
            ref={triggerRef}
            type="button"
            className={`nav__menu-btn${open ? ' is-open' : ''}`}
            aria-expanded={open}
            aria-controls="menu-overlay"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="nav__menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
            Menu
          </button>

          <a className="nav__logo" href="#home" aria-label="Nelliy's — back to top">
            Nelliy<span>&apos;s</span>
          </a>
        </div>

        <a className="btn btn--primary nav__cta" href="#reserve">
          Reserve a Table
        </a>
      </header>

      <MenuOverlay open={open} onClose={() => setOpen(false)} triggerRef={triggerRef} />
    </>
  )
}
