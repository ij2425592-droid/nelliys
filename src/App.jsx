import Navbar      from './components/Navbar'
import Hero        from './components/Hero'
import About       from './components/About'
import Menu        from './components/Menu'
import Experience  from './components/Experience'
import Reviews     from './components/Reviews'
import Reservation from './components/Reservation'
import Footer      from './components/Footer'

export default function App() {
  return (
    <>
      {/* Fixed gradient mesh + ambient orbs */}
      <div className="mesh-bg" aria-hidden="true" />
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="orb orb-3" aria-hidden="true" />

      <Navbar />
      <Hero />
      <About />
      <Menu />
      <Experience />
      <Reviews />
      <Reservation />
      <Footer />
    </>
  )
}
