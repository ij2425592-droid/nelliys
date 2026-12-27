import { useEffect, useState } from 'react'

/**
 * Fixed glass navbar: logo left (shifted right to clear the fixed
 * MENU pill — see MenuButton.jsx), Reserve CTA right. The header
 * lives INSIDE the page sheet (App.jsx), so it tilts away with the
 * page when the menu opens; the MENU pill itself stays outside.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  // Scroll state — checked once on load too (review fix).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav__left">
        <a className="nav__logo" href="#home" aria-label="Nelliy's — back to top">
          Nelliy<span>&apos;s</span>
        </a>
      </div>

      <a className="btn btn--primary nav__cta" href="#reserve">
        Reserve a Table
      </a>
    </header>
  )
}
