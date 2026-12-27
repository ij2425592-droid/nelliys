import { MARQUEE_ITEMS } from '../content/site.js'

/** Endless ticker band. Purely decorative — hidden from screen readers. */
export default function Marquee() {
  const row = (
    <div className="marquee__row">
      {MARQUEE_ITEMS.map((text) => (
        <span className="marquee__item" key={text}>
          {text}
          <i aria-hidden="true">✦</i>
        </span>
      ))}
    </div>
  )

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  )
}
