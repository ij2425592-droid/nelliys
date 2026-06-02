import { useReveal } from '../hooks/useReveal'
import styles from './About.module.css'

const features = [
  { icon: '🌶️', label: 'House-Ground Spices' },
  { icon: '🍞', label: '72-hr Fermented Injera' },
  { icon: '🌱', label: 'Locally Sourced' },
  { icon: '🏆', label: 'Award-Winning Kitchen' },
]

export default function About() {
  const [ref, visible] = useReveal()

  return (
    <section className="section" id="about">
      <div className={styles.grid}>
        {/* Image stack */}
        <div className={`${styles.imgStack} reveal-left ${visible ? 'visible' : ''}`} ref={ref}>
          <div className={styles.imgMain}>🍲</div>
          <div className={styles.imgFloat}>🌿</div>
          <div className={styles.floatBadge}>
            <span className={styles.badgeTag}>Signature Dish</span>
            <span className={styles.badgeName}>Doro Wat</span>
            <span className={styles.badgeSub}>The soul of Ethiopia</span>
          </div>
        </div>

        {/* Text */}
        <div className={`${styles.text} reveal-right ${visible ? 'visible' : ''}`}>
          <div className="section-label">Our Story</div>
          <h2 className="section-title">
            Food That<br /><em>Carries Memory</em>
          </h2>
          <div className="divider" />
          <p className={styles.para}>
            Nelliys was born from a mother's kitchen in Kirkos, Addis Ababa. Nelliy
            herself began cooking at age twelve, learning to grind berbere by hand and
            coax extraordinary depth from a single pot. What started as feeding the
            neighbourhood became a restaurant beloved across the city.
          </p>
          <p className={styles.para}>
            Every dish we serve honours that tradition — unhurried, hand-made, and
            deeply seasoned with generations of love. Our injera ferments for three
            full days. Our spices are sourced from Tigray and blended on-site each morning.
          </p>
          <div className={styles.features}>
            {features.map(f => (
              <div key={f.label} className={styles.pill}>
                <span className={styles.pillIcon}>{f.icon}</span>
                <span>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
