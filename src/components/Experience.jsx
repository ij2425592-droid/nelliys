import { useReveal } from '../hooks/useReveal.js'

// Numbered cards, in the spirit of Fuzz's "how it works" steps.
const cards = [
  {
    n: '01',
    icon: '🔥',
    title: 'Ancient Recipes',
    body: 'Our recipes descend from generations of Ethiopian home cooks. Nothing is rushed, nothing is compromised — every stew simmers for hours.',
  },
  {
    n: '02',
    icon: '🫂',
    title: 'Communal Dining',
    body: 'Ethiopian dining is meant to be shared. Our large mesob tables invite laughter, warmth, and genuine human connection.',
  },
  {
    n: '03',
    icon: '☕',
    title: 'Coffee Ceremony',
    body: 'End every meal with a full three-round ceremony — roasted, brewed, and poured table-side with rising frankincense smoke.',
  },
]

export default function Experience() {
  const [ref, visible] = useReveal()

  return (
    <section className="section experience" id="experience" ref={ref}>
      <div className={`experience__head reveal ${visible ? 'is-visible' : ''}`}>
        <p className="section-label">03 — Why Nelliy&apos;s</p>
        <h2 className="section-title">
          More Than a <em>Meal</em>
        </h2>
      </div>

      <div className="experience__grid">
        {cards.map((c, i) => (
          <article
            key={c.title}
            className={`experience__card reveal ${visible ? 'is-visible' : ''}`}
            style={{ '--d': `${0.1 + i * 0.12}s` }}
          >
            <span className="experience__num" aria-hidden="true">
              {c.n}
            </span>
            <span className="experience__icon" aria-hidden="true">
              {c.icon}
            </span>
            <h3 className="experience__title">{c.title}</h3>
            <p className="experience__body">{c.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
