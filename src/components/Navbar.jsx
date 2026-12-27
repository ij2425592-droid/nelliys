import { useEffect, useRef, useState } from 'react'
import { NAV_LINKS } from '../content/site.js'

/**
 * Fixed glass navbar with scroll-spy, an accessible mobile drawer
 * (aria-expanded, Escape to close, inert while closed) and a logo that
 * is a real link.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const panelRef = useRef(null)
  const burgerRef = useRef(null)

  // Scroll state — checked once on load too (review fix).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Scroll-spy: highlight the section currently under the navbar.
  useEffect(() => {
    const els = NAV_LINKS.map((l) => document.querySelector(l.href)).filter(Boolean)
    if (!els.length || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(`#${en.target.id}`)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Drawer: inert while closed on mobile layouts, body scroll lock, focus.
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const mq = window.matchMedia('(max-width: 860px)')
    const apply = () => {
      panel.inert = mq.matches && !open
      document.body.style.overflow = mq.matches && open ? 'hidden' : ''
    }
    apply()
    mq.addEventListener('change', apply)

    if (open) {
      panel.querySelector('a')?.focus()
    } else if (panel.contains(document.activeElement)) {
      burgerRef.current?.focus()
    }
    return () => {
      mq.removeEventListener('change', apply)
      document.body.style.overflow = ''
    }
  }, [open])

  // Escape closes the drawer.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <a className="nav__logo" href="#home" aria-label="Nelliy's — back to top">
        Nelliy<span>&apos;s</span>
      </a>

      <nav
        id="nav-panel"
        ref={panelRef}
        className={`nav__links ${open ? 'nav__links--open' : ''}`}
        aria-label="Main"
      >
        {NAV_LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className={active === l.href ? 'is-active' : ''}
            onClick={() => setOpen(false)}
          >
            {l.label}
          </a>
        ))}
        <a className="btn btn--primary nav__cta-mobile" href="#reserve" onClick={() => setOpen(false)}>
          Reserve a Table
        </a>
      </nav>

      <a className="btn btn--primary nav__cta" href="#reserve">
        Reserve a Table
      </a>

      <button
        ref={burgerRef}
        type="button"
        className={`nav__burger ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls="nav-panel"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      {open && (
        <button
          type="button"
          className="nav__backdrop"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}
    </header>
  )
}
