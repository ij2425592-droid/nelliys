import { useReveal } from '../hooks/useReveal'
import styles from './Experience.module.css'

const cards = [
  {
    icon: '🔥',
    title: 'Ancient Recipes',
    body: 'Our recipes descend from generations of Ethiopian home cooks. Nothing is rushed, nothing is compromised — every stew simmers for hours.',
  },
  {
    icon: '🫂',
    title: 'Communal Dining',
    body: 'Ethiopian dining is meant to be shared. Our large mesob tables invite laughter, warmth, and genuine human connection.',
  },
  {
    icon: '☕',
    title: 'Coffee Ceremony',
    body: 'End every meal with a full three-round ceremony — roasted, brewed, and poured table-side with rising frankincense smoke.',
  },
]

export default function Experience() {
  const [ref, visible] = useReveal()

  return (
    <section
      className={`section ${styles.expSection}`}
      id="experience"
      ref={ref}
    >
      <div
        className={`reveal ${visible ? 'visible' : ''}`}
        style={{ textAlign: 'center', maxWidth: 500, margin: '0 auto' }}
      >
        <div className="section-label center">Why Nelliys</div>
        <h2 className="section-title center">More Than a <em>Meal</em></h2>
      </div>

      <div className={styles.grid}>
        {cards.map((c, i) => (
          <div
            key={c.title}
            className={`${styles.card} glass-card reveal ${visible ? 'visible' : ''}`}
            style={{ transitionDelay: `${0.1 + i * 0.12}s` }}
          >
            <div className={styles.icon}>{c.icon}</div>
            <h3 className={styles.cardTitle}>{c.title}</h3>
            <p className={styles.cardBody}>{c.body}</p>
            <div className={styles.glow} />
          </div>
        ))}
      </div>
    </section>
  )
}
