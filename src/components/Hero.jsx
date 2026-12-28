/**
 * Hero: centred headline block that appears after the cinematic
 * walk-in. The 3D dish keyboard lives on the hero table at the end
 * of the journey (CinematicJourney), so this section is the title /
 * calls-to-action beat before Our Story. Stats live in their own
 * band below (they used to overlap the buttons on small laptops).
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
      </div>
    </section>
  )
}
