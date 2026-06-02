import { useReveal } from '../hooks/useReveal'
import styles from './Menu.module.css'

const dishes = [
  {
    emoji: '🫕',
    tag: 'Signature · Chef\'s Pick',
    name: 'Doro Wat',
    badge: 'Bestseller',
    desc: 'Slow-braised chicken in rich berbere sauce, butter-poached eggs, served atop fresh injera',
    price: 'ETB 480',
    wide: true,
    gradient: 'linear-gradient(145deg,#4A1D0C,#8B3A15)',
  },
  {
    emoji: '🥩',
    tag: 'Meat · Traditional',
    name: 'Kitfo',
    desc: 'Ethiopian steak tartare seasoned with mitmita & spiced butter',
    price: 'ETB 420',
    tall: true,
    gradient: 'linear-gradient(145deg,#3D1A0A,#6B2A0E)',
  },
  {
    emoji: '🫙',
    tag: 'Vegan · Daily',
    name: 'Beyaynetu',
    desc: 'Fasting platter with six seasonal vegetable wats',
    price: 'ETB 280',
    gradient: 'linear-gradient(145deg,#2A1A0A,#5C2A10)',
  },
  {
    emoji: '🌾',
    tag: 'Side · House-Made',
    name: 'Injera Firfir',
    desc: 'Torn injera tossed with berbere-spiced stew & fresh chili',
    price: 'ETB 180',
    gradient: 'linear-gradient(145deg,#1A2A0A,#2A4A10)',
  },
  {
    emoji: '☕',
    tag: 'Beverage · Ceremony',
    name: 'Ethiopian Coffee',
    desc: 'Full traditional jebena ceremony, three rounds with frankincense',
    price: 'ETB 120',
    gradient: 'linear-gradient(145deg,#2A0A1A,#4A0A2A)',
  },
]

export default function Menu() {
  const [ref, visible] = useReveal()

  return (
    <section className="section" id="menu" ref={ref}>
      <div className={`reveal ${visible ? 'visible' : ''}`}>
        <div className="section-label">Signature Plates</div>
        <h2 className="section-title">A Feast <em>Worth Sharing</em></h2>
      </div>

      <div className={styles.bento}>
        {dishes.map((d, i) => (
          <div
            key={d.name}
            className={`
              ${styles.card}
              ${d.wide ? styles.wide : ''}
              ${d.tall ? styles.tall : ''}
              reveal ${visible ? 'visible' : ''}
            `}
            style={{ transitionDelay: `${0.08 + i * 0.08}s` }}
          >
            <div
              className={styles.imgBox}
              style={{ background: d.gradient, height: d.wide ? '220px' : '190px' }}
            >
              {d.emoji}
            </div>
            <div className={styles.overlay} />
            <div className={styles.priceBadge}>{d.price}</div>
            <div className={styles.body}>
              <div className={styles.tag}>{d.tag}</div>
              <div className={styles.name}>
                {d.name}
                {d.badge && <span className={styles.badge}>{d.badge}</span>}
              </div>
              <div className={styles.desc}>{d.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
