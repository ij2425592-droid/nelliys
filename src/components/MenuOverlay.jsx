import { useEffect, useRef, useState } from 'react'
import { CONTACT, FOOTER_LINKS } from '../content/site.js'

/**
 * Full-screen menu overlay (FuzzPro-style): giant numbered links on the
 * left, a tilted fire-orange preview panel on the right that swaps its
 * dish photo + headline as you hover/focus each link. Opens from the
 * navbar's left-side MENU pill; closes via its Close pill, Escape, or
 * picking a destination. While closed the panel is visibility:hidden +
 * inert, body scroll is locked while open, focus returns to the trigger.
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

export default function MenuOverlay({ open, onClose, triggerRef }) {
  const rootRef = useRef(null)
  const closeRef = useRef(null)
  const [active, setActive] = useState('#reserve')

  // Inert + scroll-lock while closed; focus the Close pill on open and
  // hand focus back to the MENU button on close.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    root.inert = !open
    if (open) {
      document.body.style.overflow = 'hidden'
      closeRef.current?.focus()
    } else {
      document.body.style.overflow = ''
      if (root.contains(document.activeElement)) {
        triggerRef?.current?.focus()
      }
    }
    return () => {
      document.body.style.overflow = ''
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

      <button
        ref={closeRef}
        type="button"
        className="menu-overlay__close"
        onClick={onClose}
        aria-label="Close menu"
      >
        <span aria-hidden="true">×</span> Close
      </button>

      <div className="menu-overlay__inner">
        <nav aria-label="Menu sections">
          <p className="menu-overlay__eyebrow">
            <i aria-hidden="true" /> Where to next?
          </p>
          <ul className="menu-overlay__list">
            {FOOTER_LINKS.map((l, i) => (
              <li key={l.href} style={{ '--i': i }}>
                <a
                  href={l.href}
                  className={active === l.href ? 'is-active' : ''}
                  onMouseEnter={() => setActive(l.href)}
                  onFocus={() => setActive(l.href)}
                  onClick={onClose}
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

        {/* Decorative preview — the links themselves carry the meaning. */}
        <div className="menu-overlay__panel" aria-hidden="true">
          <div className="menu-overlay__panel-inner" key={active}>
            <img className="menu-overlay__panel-img" src={preview.img} alt="" />
            <div className="menu-overlay__panel-shade" />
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
