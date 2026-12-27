import { useTilt } from '../hooks/useTilt.js'

/**
 * Hero: split layout — copy on the left, a 3D-tilted platter scene with
 * floating glass chips on the right. Stats moved out of the hero entirely
 * (they used to overlap the buttons on small laptops — review fix).
 */
export default function Hero() {
  const sceneRef = useTilt(5)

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

        <div className="hero__scene" ref={sceneRef}>
          <div className="hero__platter">
            <img
              src="/images/hero-platter.jpg"
              alt="A shared Ethiopian injera platter topped with colourful wats, stews and salad"
              width="900"
              height="700"
            />
          </div>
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
        </div>
      </div>
    </section>
  )
}
