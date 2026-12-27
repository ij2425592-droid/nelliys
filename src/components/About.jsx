import { useReveal } from '../hooks/useReveal.js'
import { useTilt } from '../hooks/useTilt.js'

// "Award-Winning Kitchen" was removed — it could not be verified (review finding).
const features = [
  { icon: '🌶️', label: 'House-Ground Spices' },
  { icon: '🍞', label: '72-hr Fermented Injera' },
  { icon: '🌱', label: 'Locally Sourced' },
  { icon: '🏡', label: 'Family-Run Kitchen' },
]

export default function About() {
  const [ref, visible] = useReveal()
  const frameRef = useTilt(6)

  return (
    <section className="section about" id="about" ref={ref}>
      <div className="about__grid">
        <div className={`about__media reveal ${visible ? 'is-visible' : ''}`}>
          <div className="about__frame" ref={frameRef}>
            <img
              src="/images/dining-room.jpg"
              alt="The dining room at Nelliy's in the evening, with mesob tables set for guests"
              width="780"
              height="780"
              loading="lazy"
            />
          </div>
          <div className="about__float" aria-hidden="true">
            <img src="/images/spices.jpg" alt="" width="260" height="170" loading="lazy" />
            <span>Blended in-house, every morning</span>
          </div>
          <div className="about__tag" aria-hidden="true">
            <span>Signature dish</span>
            <b>Doro Wat</b>
            <i>The soul of Ethiopia</i>
          </div>
        </div>

        <div
          className={`about__text reveal ${visible ? 'is-visible' : ''}`}
          style={{ '--d': '0.12s' }}
        >
          <p className="section-label">01 — Our Story</p>
          <h2 className="section-title">
            Food That
            <br />
            <em>Carries Memory</em>
          </h2>
          <div className="divider" aria-hidden="true" />

          <p className="about__para">
            Nelliys was born from a mother&apos;s kitchen in Kirkos, Addis Ababa.
            Nelliy herself began cooking at age twelve, learning to grind berbere
            by hand and coax extraordinary depth from a single pot. What started
            as feeding the neighbourhood became a restaurant beloved across the
            city.
          </p>
          <p className="about__para">
            Every dish we serve honours that tradition — unhurried, hand-made,
            and deeply seasoned with generations of love. Our injera ferments for
            three full days. Our spices are sourced from Tigray and blended
            on-site each morning.
          </p>

          <ul className="about__pills">
            {features.map((f) => (
              <li key={f.label}>
                <span aria-hidden="true">{f.icon}</span> {f.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
