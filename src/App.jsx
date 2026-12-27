import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Menu from './components/Menu'
import Showcase from './components/Showcase'
import Experience from './components/Experience'
import Stats from './components/Stats'
import Reviews from './components/Reviews'
import Reservation from './components/Reservation'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      {/* Ambient background (decorative) */}
      <div className="mesh-bg" aria-hidden="true" />
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />

      <Preloader />
      <Cursor />
      <Navbar />

      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Menu />
        <Showcase />
        <Experience />
        <Stats />
        <Reviews />
        <Reservation />
      </main>

      <Footer />
    </>
  )
}
