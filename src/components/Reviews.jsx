import { useReveal } from '../hooks/useReveal'
import styles from './Reviews.module.css'

const reviews = [
  {
    stars: 5,
    text: '"The Doro Wat is unlike anything I have tasted outside of a grandmother\'s kitchen in Gondar. This place is a portal."',
    initials: 'AM',
    name: 'Amara Mekonnen',
    from: 'Google Review · Addis Ababa',
  },
  {
    stars: 5,
    text: '"We came for dinner and stayed for the coffee ceremony. Three hours and three rounds later, we left with full hearts."',
    initials: 'JS',
    name: 'James Sørensen',
    from: 'TripAdvisor · Copenhagen',
  },
  {
    stars: 5,
    text: '"The Beyaynetu fasting platter converted my entire table to Ethiopian food lovers in one sitting. Extraordinary."',
    initials: 'FT',
    name: 'Feven Tadesse',
    from: 'Instagram · Nairobi',
  },
]

export default function Reviews() {
  const [ref, visible] = useReveal()

  return (
    <section className="section" id="reviews" ref={ref}>
      <div
        className={`reveal ${visible ? 'visible' : ''}`}
        style={{ textAlign: 'center', maxWidth: 500, margin: '0 auto' }}
      >
        <div className="section-label center">Guest Stories</div>
        <h2 className="section-title center">Words That <em>Move Us</em></h2>
      </div>

      <div className={styles.grid}>
        {reviews.map((r, i) => (
          <div
            key={r.name}
            className={`${styles.card} glass-card reveal ${visible ? 'visible' : ''}`}
            style={{ transitionDelay: `${0.1 + i * 0.12}s` }}
          >
            <div className={styles.stars}>{'★'.repeat(r.stars)}</div>
            <p className={styles.text}>{r.text}</p>
            <div className={styles.reviewer}>
              <div className={styles.avatar}>{r.initials}</div>
              <div>
                <div className={styles.name}>{r.name}</div>
                <div className={styles.from}>{r.from}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
