import { useEffect, useRef, useState } from 'react'
import { CONTACT, FOOTER_LINKS } from '../content/site.js'

/**
 * Full-screen menu revealed when the home page sheet tilts away
 * (App.jsx): the dining-room photo sits at a slight angle behind
 * giant numbered links on the left; hovering/focusing a link swaps
 * the tilted preview strip beneath the list. The fixed MENU pill
 * (MenuButton.jsx) is the close control. While closed the panel is
 * visibility:hidden + inert; focus lands on the first link on open
 * and returns to the MENU pill on close. App owns scroll lock/restore.
 */
const PREVIEWS = {
  '#home': {
    eyebrow: 'Home',
    word: 'Taste.',
    blurb: 'Handcrafted injera, slow-simmered stews, and ancient spice blends — served at mesob tables made for sharing.',
    img: '/images/hero-platter.jpg',
  },
  '#about': {
    eyebrow: 'Our story',
    word: 'Story.',
    blurb: "Born in a mother's kitchen in Kirkos — Nelly began grinding berbere by hand at twelve.",
    img: '/images/dining-room.jpg',
  },
  '#menu': {
    eyebrow: 'The menu',
    word: 'Menu.',
    blurb: 'Doro wat, tibs, kitfo and shiro — every dish unhurried, hand-made, and deeply seasoned.',
    img: '/images/doro-wat.jpg',
  },
  '#experience': {
    eyebrow: 'Experience',
    word: 'Feast.',
    blurb: 'End every meal with a full three-round coffee ceremony, roasted and poured table-side.',
    img: '/images/coffee.jpg',
  },
  '#reviews': {
    eyebrow: 'Guest book',
    word: 'Words.',
    blurb: '“This place is a portal.” — what our guests carry home with them.',
    img: '/images/spices.jpg',
  },
  '#reserve': {
    eyebrow: 'Reservations',
    word: "Let's eat.",
    blurb: 'Tell us a little about your evening — we confirm every request by phone.',
    img: '/images/injera-firfir.jpg',
  },
}

export default function MenuOverlay({ open, onClose, onNavigate, triggerRef }) {
  const rootRef = useRef(null)
  const firstLinkRef = useRef(null)
  const wasOpen = useRef(false)
  const [active, setActive] = useState('#reserve')

  // Inert while closed; focus the first link on open, hand focus back
  // to the MENU pill on close.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    root.inert = !open
    if (open) {
      wasOpen.current = true
      firstLinkRef.current?.focus({ preventScroll: true })
    } else if (wasOpen.current) {
      wasOpen.current = false
      if (root.contains(document.activeElement)) {
        triggerRef?.current?.focus({ preventScroll: true })
      }
    }
  }, [open, triggerRef])

  // Escape closes; Tab is trapped inside the overlay while open.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !rootRef.current) return
      const focusables = [
        ...rootRef.current.querySelectorAll('a[href], button:not([disabled])'),
      ].filter((el) => el.offsetParent !== null)
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const preview = PREVIEWS[active] ?? PREVIEWS['#reserve']

  return (
    <div
      ref={rootRef}
      id="menu-overlay"
      className={`menu-overlay${open ? ' is-open' : ''}`}
      role="dialog"
      aria-modal={open || undefined}
      aria-label="Site menu"
    >
      <div className="menu-overlay__bg" aria-hidden="true">
        <img src="/images/dining-room.jpg" alt="" />
      </div>

      <div className="menu-overlay__inner">
        <nav aria-label="Menu sections">
          <p className="menu-overlay__eyebrow">
            <i aria-hidden="true" /> Where to next?
          </p>
          <ul className="menu-overlay__list">
            {FOOTER_LINKS.map((l, i) => (
              <li key={l.href} style={{ '--i': i }}>
                <a
                  ref={i === 0 ? firstLinkRef : undefined}
                  href={l.href}
                  className={active === l.href ? 'is-active' : ''}
                  onMouseEnter={() => setActive(l.href)}
                  onFocus={() => setActive(l.href)}
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigate(l.href)
                  }}
                >
                  <small aria-hidden="true">{String(i + 1).padStart(2, '0')}</small>
                  {l.label}
                  <span className="menu-overlay__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Decorative preview strip — the links themselves carry the meaning. */}
        <div className="menu-overlay__panel" aria-hidden="true">
          <div className="menu-overlay__panel-inner" key={active}>
            <img className="menu-overlay__panel-img" src={preview.img} alt="" />
            <div className="menu-overlay__panel-content">
              <p className="menu-overlay__panel-eyebrow">• {preview.eyebrow}</p>
              <p className="menu-overlay__panel-word">{preview.word}</p>
              <p className="menu-overlay__panel-blurb">{preview.blurb}</p>
            </div>
          </div>
        </div>

        <div className="menu-overlay__foot">
          <div className="menu-overlay__foot-block">
            <p>Say hello</p>
            <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a>
          </div>
          <div className="menu-overlay__foot-block">
            <p>Visit</p>
            <span>{CONTACT.addressLines.join(' · ')}</span>
          </div>
          <div className="menu-overlay__foot-block">
            <p>Kitchen hours</p>
            <span>
              Lunch {CONTACT.hours.lunch} · Dinner {CONTACT.hours.dinner}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
