import { Suspense, lazy } from 'react'

// Three.js (~500 kB) loads as its own chunk AFTER first paint; the
// Suspense fallback is the same platter <img> the 3D plate fades over.
const HeroPlate3D = lazy(() => import('./HeroPlate3D.jsx'))

/**
 * Hero: split layout — copy on the left, a scroll-choreographed 3D platter
 * (real WebGL, HeroPlate3D) with floating glass chips on the right.
 * Stats live in their own band below (they used to overlap the buttons
 * on small laptops — review fix).
 */
export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero__glow" aria-hidden="true" />

      <div className="hero__grid">
        <div className="hero__copy">
          <p className="hero__badge">
            <span className="hero__dot" aria-hidden="true" />
            Addis Ababa · Est. 2012
          </p>

          <h1 className="hero__title">
            Where <em>Ethiopia</em>
            <br />
            Comes to the Table
          </h1>

          <p className="hero__sub">
            Handcrafted injera, slow-simmered stews, and ancient spice blends
            served in a setting as rich as our heritage.
          </p>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#reserve">
              Reserve a Table
            </a>
            <a className="btn btn--ghost" href="#menu">
              View Our Menu
            </a>
          </div>

          <a className="hero__scroll" href="#about">
            Scroll to the feast <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className="hero__scene">
          <Suspense
            fallback={
              <div
                className="plate3d"
                role="img"
                aria-label="A shared Ethiopian injera platter topped with colourful wats, stews and salad"
              >
                <img
                  className="plate3d__fallback"
                  src="/images/hero-platter.jpg"
                  alt=""
                  width="900"
                  height="700"
                />
              </div>
            }
          >
            <HeroPlate3D />
          </Suspense>
          <div className="hero__chip hero__chip--1" aria-hidden="true">
            <b>72-hour</b>
            <span>fermented injera</span>
          </div>
          <div className="hero__chip hero__chip--2" aria-hidden="true">
            <b>Ground</b>
            <span>this morning</span>
          </div>
          <div className="hero__chip hero__chip--3" aria-hidden="true">
            <b>Nightly</b>
            <span>coffee ceremony</span>
          </div>
          <p className="hero__hint" aria-hidden="true">
            Drag the platter · Scroll to turn it
          </p>
        </div>
      </div>
    </section>
  )
}
