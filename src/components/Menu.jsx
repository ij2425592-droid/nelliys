import { useEffect, useMemo, useRef, useState } from 'react'
import { useReveal } from '../hooks/useReveal.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { CATEGORIES, DISHES } from '../content/menu.js'

const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id

/** Every search word must appear in the dish's name, tag, description or price. */
function dishMatches(dish, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const haystack =
    `${dish.name} ${dish.tag} ${dish.desc} ${dish.price} ${categoryLabel(dish.category)}`.toLowerCase()
  return terms.every((t) => haystack.includes(t))
}

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}

/** Blend two dish theme colours (the stage background morphs per dish). */
function mixThemes(dishes, floatIndex) {
  if (dishes.length === 0) return '#2b1c10'
  const i = Math.min(dishes.length - 1, Math.max(0, Math.floor(floatIndex)))
  const j = Math.min(dishes.length - 1, i + 1)
  const t = Math.min(1, Math.max(0, floatIndex - i))
  const a = hexToRgb(dishes[i].theme)
  const b = hexToRgb(dishes[j].theme)
  const mixed = a.map((v, k) => Math.round(v + (b[k] - v) * t))
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`
}

/**
 * Dwell-then-move remap: each dish holds centred for the first 55% of
 * its scroll segment, then eases to the next (smoothstep). Without
 * this the plates spend half the scroll spread across the screen with
 * an empty centre; with it they behave like the reference slides.
 */
function dwellFloat(f, count) {
  if (count <= 1) return 0
  const clamped = Math.min(count - 1, Math.max(0, f))
  const i = Math.floor(clamped)
  if (i >= count - 1) return count - 1
  const t = clamped - i
  if (t <= 0.55) return i
  const u = (t - 0.55) / 0.45
  return i + u * u * (3 - 2 * u)
}

/**
 * The menu, rebuilt exactly like the @iam.hivi «Sushi Verse» reference:
 *
 * 1. GIANT-WORD STAGE — a tall scroll track with a sticky viewport.
 *    The whole background is one flat colour per dish (crimson, emerald,
 *    golden, midnight…) and morphs as you scroll. Each dish name is set
 *    in huge condensed white type *behind* a centred circular plate
 *    photo that covers the middle letters; the previous/next plates
 *    peek in from the screen edges. Bottom-left: eyebrow, headline,
 *    description and a white «EXPLORE DISH» pill. Bottom-right: the
 *    dish index (name + colour dot), clickable to jump to a dish.
 *    The stage is the visual twin of the rows below, so its imagery is
 *    decorative (alt="", names are spans, not headings).
 *
 * 2. SIGNATURE COLLECTION — full-width tinted rows, one per dish:
 *    circular plate left, tag + number, huge condensed dish name,
 *    tagline, description, price and two outline buttons right.
 *
 * Category filters + text search (hospitality pack) still drive both.
 * Reduced-motion users get a static stage (first dish) + the rows.
 */
export default function Menu() {
  const [collectionRef, collectionVisible] = useReveal()
  const reduced = useReducedMotion()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')

  const dishes = useMemo(
    () =>
      DISHES.filter(
        (d) => (category === 'all' || d.category === category) && dishMatches(d, query),
      ),
    [category, query],
  )

  const wrapRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 760,
  )
  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 760)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const stageStatic = reduced || dishes.length <= 1
  const stageDishes = reduced ? dishes.slice(0, 1) : dishes
  const floatIndex = stageStatic
    ? 0
    : dwellFloat(progress * (dishes.length - 1), dishes.length)
  const activeIndex = Math.min(
    stageDishes.length - 1,
    Math.max(0, Math.round(floatIndex)),
  )
  const activeDish = stageDishes[activeIndex]

  // Restart the stage whenever the filtered set changes.
  useEffect(() => {
    setProgress(0)
  }, [category, query])

  // Filtering resizes the stage track (100dvh per dish). The filters
  // live below the stage, so without compensation shrinking the track
  // would shift the collection up by the same amount and the page
  // would jump forward past the menu. Shift scroll by the delta to
  // keep the collection where the visitor is looking at it.
  const prevLenRef = useRef(dishes.length)
  useEffect(() => {
    const prev = prevLenRef.current
    prevLenRef.current = dishes.length
    if (prev === dishes.length) return
    const el = wrapRef.current
    if (!el) return
    const wrapTop = el.getBoundingClientRect().top + window.scrollY
    if (window.scrollY > wrapTop) {
      const delta = (prev - dishes.length) * window.innerHeight
      window.scrollTo({
        top: Math.max(wrapTop, window.scrollY - delta),
        behavior: 'instant',
      })
    }
  }, [dishes.length])

  // Scroll → fractional dish index (rAF-throttled, like Showcase).
  useEffect(() => {
    if (stageStatic) return undefined
    let raf = 0
    const update = () => {
      const el = wrapRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0
      setProgress(p)
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [stageStatic, dishes.length])

  /** Scroll the sticky stage so dish `i` is centred (index + row buttons). */
  const scrollToDish = (i) => {
    const el = wrapRef.current
    if (!el || stageStatic) return
    const rectTop = el.getBoundingClientRect().top + window.scrollY
    const total = el.offsetHeight - window.innerHeight
    const y = rectTop + (i / Math.max(1, dishes.length - 1)) * total
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
  }

  const indexRef = useRef(null)

  // Keep the active dish visible in the (scrollable) mobile index row.
  useEffect(() => {
    const nav = indexRef.current
    if (!nav || !narrow) return
    const btn = nav.querySelector('.menu-stage__index-item.is-active')
    if (!btn) return
    const navRect = nav.getBoundingClientRect()
    const btnRect = btn.getBoundingClientRect()
    nav.scrollLeft += btnRect.left - navRect.left - navRect.width / 2 + btnRect.width / 2
  }, [activeIndex, narrow])

  const resetMenu = () => {
    setCategory('all')
    setQuery('')
  }

  return (
    <section className="menu" id="menu">
      {dishes.length > 0 && activeDish ? (
        <div
          className={`menu-stage-wrap${stageStatic ? ' is-static' : ''}`}
          ref={wrapRef}
          style={stageStatic ? undefined : { height: `${dishes.length * 100}dvh` }}
        >
          <div
            className="menu-stage"
            style={{ backgroundColor: mixThemes(stageDishes, floatIndex) }}
          >
            <p className="menu-stage__toplabel" aria-hidden="true">
              Nelliy&apos;s · Signature Menu
            </p>

            <span className="menu-stage__ring" aria-hidden="true" />

            {stageDishes.map((d, i) => {
              const offset = i - floatIndex
              const abs = Math.abs(offset)
              return (
                <span
                  key={d.id}
                  className="menu-stage__word"
                  aria-hidden="true"
                  style={{
                    fontSize: narrow
                      ? `min(30vw, ${(240 / Math.max(3, d.giant.length)).toFixed(1)}vw)`
                      : `min(27vw, ${(178 / Math.max(3, d.giant.length)).toFixed(1)}vw, 32vh)`,
                    transform: `translate(-50%, -50%) translateX(${offset * 102}vw)`,
                    opacity: Math.max(0, 1 - Math.max(0, abs - 0.55) * 1.4),
                    zIndex: 1,
                  }}
                >
                  {d.giant}
                </span>
              )
            })}

            {stageDishes.map((d, i) => {
              const offset = i - floatIndex
              const abs = Math.abs(offset)
              return (
                <div
                  key={d.id}
                  className="menu-stage__plate"
                  aria-hidden="true"
                  style={{
                    transform: `translate(-50%, -50%) translateX(${offset * 57}vw) scale(${1 - Math.min(abs, 1) * 0.16})`,
                    opacity: abs > 2.2 ? 0 : Math.max(0.25, 1 - Math.max(0, abs - 1) * 0.55),
                    zIndex: 10 - i,
                  }}
                >
                  <img src={d.img} alt="" width="640" height="640" loading={i === 0 ? 'eager' : 'lazy'} />
                </div>
              )
            })}

            <div className="menu-stage__copy" key={activeDish.id}>
              <p className="menu-stage__eyebrow">— {activeDish.tag}</p>
              <p className="menu-stage__headline">{activeDish.headline}</p>
              <p className="menu-stage__desc">{activeDish.desc}</p>
              <a className="menu-stage__explore" href={`#dish-${activeDish.id}`}>
                Explore Dish
              </a>
            </div>

            {!stageStatic ? (
              <nav className="menu-stage__index" aria-label="Menu dishes" ref={indexRef}>
                {dishes.map((d, i) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`menu-stage__index-item${i === activeIndex ? ' is-active' : ''}`}
                    aria-current={i === activeIndex ? 'true' : undefined}
                    onClick={() => scrollToDish(i)}
                  >
                    <span>{d.name}</span>
                    <span
                      className="menu-stage__dot"
                      style={{ backgroundColor: d.dot }}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </nav>
            ) : null}

            {!stageStatic ? (
              <p className="menu-stage__counter" aria-hidden="true">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(dishes.length).padStart(2, '0')}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className={`menu-collection section${collectionVisible ? ' is-visible' : ''}`} ref={collectionRef} id="menu-collection">
        <div className="menu__head">
          <p className="section-label">02 — The Menu</p>
          <h2 className="menu-collection__title">Signature Collection</h2>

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
          <div className="menu-collection__rows">
            {dishes.map((d, i) => (
              <article
                key={d.id}
                id={`dish-${d.id}`}
                className="signature-row"
                style={{ '--dish-theme': d.theme }}
              >
                <div className="signature-row__plate">
                  <img src={d.img} alt={d.alt} width="640" height="640" loading="lazy" />
                </div>
                <div className="signature-row__body">
                  <p className="signature-row__meta">
                    <span>{d.tag}</span>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                  </p>
                  <h3 className="signature-row__name">
                    {d.name}
                    {d.badge ? <span className="signature-row__badge">{d.badge}</span> : null}
                  </h3>
                  <p className="signature-row__tagline">{d.tagline}</p>
                  <p className="signature-row__desc">{d.desc}</p>
                  <div className="signature-row__actions">
                    <button
                      type="button"
                      className="signature-row__btn"
                      onClick={() => scrollToDish(i)}
                    >
                      Explore Dish
                    </button>
                    <a className="signature-row__btn" href="#reserve">
                      Book a Table
                    </a>
                    <span className="signature-row__price">{d.price}</span>
                  </div>
                </div>
              </article>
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
      </div>
    </section>
  )
}
