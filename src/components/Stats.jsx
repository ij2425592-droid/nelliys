import { useReveal } from '../hooks/useReveal.js'
import { useCountUp } from '../hooks/useCountUp.js'
import { STATS } from '../content/site.js'

function Stat({ stat, active }) {
  const shown = useCountUp(stat.value, active, stat.decimals ?? 0)
  return (
    <div className="stat">
      <p className="stat__num">
        {shown}
        <span className="stat__suffix">{stat.suffix}</span>
      </p>
      <p className="stat__label">{stat.label}</p>
    </div>
  )
}

/** Count-up band — Fuzz-style "in numbers". */
export default function Stats() {
  const [ref, visible] = useReveal(0.3)

  return (
    <section className="section stats" id="stats" ref={ref} aria-label="Nelliy's in numbers">
      <div className={`stats__inner reveal ${visible ? 'is-visible' : ''}`}>
        <div className="stats__head">
          <p className="section-label">In Numbers</p>
          <h2 className="section-title">
            A Table Set <em>Since 2012</em>
          </h2>
        </div>
        <div className="stats__grid">
          {STATS.map((s) => (
            <Stat key={s.label} stat={s} active={visible} />
          ))}
        </div>
      </div>
    </section>
  )
}
