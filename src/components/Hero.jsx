import styles from './Hero.module.css'

const stats = [
  { num: '13+',  label: 'Years of Service' },
  { num: '40+',  label: 'Signature Dishes' },
  { num: '4.9★', label: 'Guest Rating' },
]

export default function Hero() {
  const scrollTo = (id) =>
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section className={styles.hero} id="home">
      <div className={styles.inner}>
        <div className={styles.badge}>
          <span className={styles.dot} />
          Addis Ababa · Est. 2012
        </div>

        <h1 className={styles.h1}>
          Where <em>Ethiopia</em><br />Comes to the Table
        </h1>

        <p className={styles.sub}>
          Handcrafted injera, slow-simmered stews, and ancient spice blends
          served in a setting as rich as our heritage.
        </p>

        <div className={styles.actions}>
          <button className="btn-primary" onClick={() => scrollTo('#reserve')}>
            Reserve a Table
          </button>
          <button className="btn-ghost" onClick={() => scrollTo('#menu')}>
            View Our Menu
          </button>
        </div>
      </div>

      {/* Glass stats card */}
      <div className={styles.statsCard}>
        {stats.map((s, i) => (
          <div key={i} className={styles.statItem}>
            <span className={styles.statNum}>{s.num}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Decorative gradient orb inside hero */}
      <div className={styles.heroGlow} />
    </section>
  )
}
