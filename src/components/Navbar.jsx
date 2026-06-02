import { useState, useEffect } from 'react'
import styles from './Navbar.module.css'

const links = [
  { label: 'Our Story', href: '#about' },
  { label: 'Menu',      href: '#menu' },
  { label: 'Experience',href: '#experience' },
  { label: 'Reserve',   href: '#reserve' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (href) => {
    setOpen(false)
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.logo} onClick={() => scrollTo('#home')}>
        Nelliy<span>'s</span>
      </div>

      <ul className={`${styles.links} ${open ? styles.open : ''}`}>
        {links.map(l => (
          <li key={l.label}>
            <a href={l.href} onClick={e => { e.preventDefault(); scrollTo(l.href) }}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>

      <button
        className={styles.cta}
        onClick={() => scrollTo('#reserve')}
      >
        Reserve a Table
      </button>

      <button
        className={styles.burger}
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle menu"
      >
        <span /><span /><span />
      </button>
    </nav>
  )
}
