import { useState } from 'react'
import { useReveal } from '../hooks/useReveal.js'
import { useTilt } from '../hooks/useTilt.js'
import { CATEGORIES, DISHES } from '../content/menu.js'

function DishCard({ dish, visible, index }) {
  const tiltRef = useTilt(6)
  return (
    <article
      className={`dish reveal ${visible ? 'is-visible' : ''}`}
      style={{ '--d': `${0.07 * index}s` }}
    >
      <div className="dish__card" ref={tiltRef}>
        <div className="dish__media">
          <img src={dish.img} alt={dish.alt} width="640" height="480" loading="lazy" />
          <span className="dish__price">{dish.price}</span>
        </div>
        <div className="dish__body">
          <p className="dish__tag">{dish.tag}</p>
          <h3 className="dish__name">
            {dish.name}
            {dish.badge ? <span className="dish__badge">{dish.badge}</span> : null}
          </h3>
          <p className="dish__desc">{dish.desc}</p>
        </div>
      </div>
    </article>
  )
}

/** Menu grid with category filters. Cards are informational (not fake buttons). */
export default function Menu() {
  const [ref, visible] = useReveal()
  const [category, setCategory] = useState('all')

  const dishes =
    category === 'all' ? DISHES : DISHES.filter((d) => d.category === category)

  return (
    <section className="section menu" id="menu" ref={ref}>
      <div className={`menu__head reveal ${visible ? 'is-visible' : ''}`}>
        <p className="section-label">02 — The Menu</p>
        <h2 className="section-title">
          A Feast <em>Worth Sharing</em>
        </h2>

        <div className="menu__filters" role="group" aria-label="Filter the menu by category">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`menu__filter ${category === c.id ? 'is-active' : ''}`}
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {dishes.length} {dishes.length === 1 ? 'dish' : 'dishes'} shown
        </p>
      </div>

      <div className="menu__grid">
        {dishes.map((d, i) => (
          <DishCard key={d.id} dish={d} visible={visible} index={i} />
        ))}
      </div>
    </section>
  )
}
