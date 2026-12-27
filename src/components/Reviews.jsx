import { useReveal } from '../hooks/useReveal.js'
import { REVIEWS } from '../content/reviews.js'

/** Guest-book quotes (sample content — see src/content/reviews.js). */
export default function Reviews() {
  const [ref, visible] = useReveal()

  return (
    <section className="section reviews" id="reviews" ref={ref}>
      <div className={`reviews__head reveal ${visible ? 'is-visible' : ''}`}>
        <p className="section-label">04 — Guest Book</p>
        <h2 className="section-title">
          Words That <em>Move Us</em>
        </h2>
      </div>

      <div className="reviews__grid">
        {REVIEWS.map((r, i) => (
          <figure
            key={r.name}
            className={`reviews__card reveal ${visible ? 'is-visible' : ''}`}
            style={{ '--d': `${0.1 + i * 0.12}s` }}
          >
            <span className="reviews__mark" aria-hidden="true">
              “
            </span>
            <p className="reviews__stars" aria-label={`${r.stars} out of 5 stars`}>
              {'★'.repeat(r.stars)}
            </p>
            <blockquote>
              <p>{r.text}</p>
            </blockquote>
            <figcaption className="reviews__who">
              <span className="reviews__avatar" aria-hidden="true">
                {r.initials}
              </span>
              <span>
                <b>{r.name}</b>
                <small>{r.from}</small>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
