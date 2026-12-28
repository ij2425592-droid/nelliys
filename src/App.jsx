import { useCallback, useEffect, useRef, useState } from 'react'
import Preloader from './components/Preloader'
import CinematicJourney from './components/CinematicJourney'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import MenuButton from './components/MenuButton'
import MenuOverlay from './components/MenuOverlay'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Menu from './components/Menu'
import Showcase from './components/Showcase'
import Experience from './components/Experience'
import Stats from './components/Stats'
import Reviews from './components/Reviews'
import Visit from './components/Visit'
import Reservation from './components/Reservation'
import Footer from './components/Footer'

/**
 * Page sheet: when the menu opens, the whole home page (navbar +
 * sections + footer) rotates/scales away like a card, revealing the
 * angled dining-room backdrop + giant links of MenuOverlay beneath.
 * The fixed MENU pill and the overlay live outside the sheet so the
 * pill stays straight. No transform while closed, so the fixed
 * navbar keeps normal viewport positioning.
 */
export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const sheetRef = useRef(null)
  const menuButtonRef = useRef(null)
  const prevScroll = useRef(0)
  const wasOpen = useRef(false)

  // Opening tilts the sheet, so jump to the top of the page (the
  // visible slice), lock scroll and inert the sheet; closing
  // restores the exact scroll position the visitor left at.
  useEffect(() => {
    const sheet = sheetRef.current
    if (menuOpen && !wasOpen.current) {
      wasOpen.current = true
      if (sheet) sheet.inert = true
      prevScroll.current = window.scrollY
      document.documentElement.style.overflow = 'hidden'
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else if (!menuOpen && wasOpen.current) {
      wasOpen.current = false
      if (sheet) sheet.inert = false
      document.documentElement.style.overflow = ''
      window.scrollTo({ top: prevScroll.current, behavior: 'instant' })
    }
  }, [menuOpen])

  const handleNavigate = useCallback((href) => {
    setMenuOpen(false)
    window.setTimeout(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    }, 80)
  }, [])

  // Footer "Replay the entrance" — back to the top of the journey.
  const replayEntry = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      {/* Ambient background (decorative) */}
      <div className="mesh-bg" aria-hidden="true" />
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />

      <Preloader />
      <Cursor />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
        triggerRef={menuButtonRef}
      />
      <MenuButton ref={menuButtonRef} open={menuOpen} onToggle={() => setMenuOpen((o) => !o)} />

      <div ref={sheetRef} className={`page-sheet${menuOpen ? ' is-menu-open' : ''}`}>
        <Navbar />

        <main id="main">
          <CinematicJourney />
          <Hero />
          <Marquee />
          <About />
          <Menu />
          <Showcase />
          <Experience />
          <Stats />
          <Reviews />
          <Visit />
          <Reservation />
        </main>

        <Footer onReplay={replayEntry} />
      </div>
    </>
  )
}
