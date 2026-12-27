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

const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id

/** Every search word must appear in the dish's name, tag, description or price. */
function dishMatches(dish, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const haystack =
    `${dish.name} ${dish.tag} ${dish.desc} ${dish.price} ${categoryLabel(dish.category)}`.toLowerCase()
  return terms.every((t) => haystack.includes(t))
}

/** Menu grid with category filters + text search. Cards are informational (not fake buttons). */
export default function Menu() {
  const [ref, visible] = useReveal()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')

  const dishes = DISHES.filter(
    (d) => (category === 'all' || d.category === category) && dishMatches(d, query),
  )

  const resetMenu = () => {
    setCategory('all')
    setQuery('')
  }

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

        <div className="menu__tools">
          <div className="field menu__search">
            <label htmlFor="menu-search">Search dishes</label>
            <input
              id="menu-search"
              type="search"
              autoComplete="off"
              placeholder="Try “kitfo” or “fasting”…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <p className="menu__count" role="status">
            {dishes.length} {dishes.length === 1 ? 'dish' : 'dishes'} shown
            {query ? (
              <>
                {' '}
                for “{query.trim()}”{' '}
                <button type="button" className="menu__clear" onClick={() => setQuery('')}>
                  Clear search
                </button>
              </>
            ) : null}
          </p>
        </div>

        <p className="menu__note">
          Allergies or fasting needs?{' '}
          <a href="#reserve">Mention them in your booking notes</a> and
          we&apos;ll guide you to the right plates.
        </p>
      </div>

      {dishes.length > 0 ? (
        <div className="menu__grid">
          {dishes.map((d, i) => (
            <DishCard key={d.id} dish={d} visible={visible} index={i} />
          ))}
        </div>
      ) : (
        <div className="menu__empty">
          <h3>No dishes match “{query.trim()}”</h3>
          <p>Try another word — or browse the full menu again.</p>
          <button type="button" className="btn btn--ghost" onClick={resetMenu}>
            Show the full menu
          </button>
        </div>
      )}
    </section>
  )
}
