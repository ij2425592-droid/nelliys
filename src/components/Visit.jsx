import { useEffect, useState } from 'react'
import { useReveal } from '../hooks/useReveal.js'
import { CONTACT } from '../content/site.js'
import { SERVICE_WINDOWS, getOpenStatus } from '../lib/openStatus.js'
import PrivateDining from './PrivateDining.jsx'

// Only facts already stated elsewhere on the site — no invented
// parking/accessibility/payment claims.
const GOOD_TO_KNOW = [
  'Walk-ins welcome — we recommend reserving for evenings',
  'Fasting-friendly dishes every day, not only on fast days',
  'Large mesob tables made for sharing with family and friends',
  'Traditional coffee ceremony every night',
]

const FAQS = [
  {
    q: 'Do I need a reservation?',
    a: 'Walk-ins are always welcome, but a reservation ensures your evening is as unhurried as our cooking — especially at dinner. Tables of 1–8 book through the reservation form below; larger gatherings use the private-dining inquiry on this page.',
  },
  {
    q: 'Do you have vegan or fasting dishes?',
    a: 'Yes — fasting-friendly dishes are on the menu every day, including Beyaynetu and Shiro Wot. Filter the menu by “Vegan & Fasting” to see them.',
  },
  {
    q: 'Can you host a birthday or group meal?',
    a: 'Gladly. Ethiopian dining is made for sharing, and our mesob tables welcome groups of every size. Send the private-dining inquiry above with your date, headcount and occasion and we will call to arrange the details.',
  },
  {
    q: 'Can I mention allergies or a special occasion?',
    a: 'Please do — add allergies, a birthday, a high chair or anything else in the notes when you book. Dishes are prepared to order, so a heads-up helps us guide you to the right plates.',
  },
  {
    q: 'Where exactly are you?',
    a: 'Bole Road, Kirkos, Addis Ababa — tap “Get directions” above and your maps app will take you to the door.',
  },
]

/**
 * "Plan your visit": live open-now status (Africa/Addis_Ababa),
 * one-tap Call / WhatsApp / Directions, good-to-know facts, the
 * private-dining inquiry form, and a plain FAQ. Answers the three
 * questions hospitality sites must answer in seconds: what is on the
 * menu, are you open now, and how do I get a table.
 */
export default function Visit() {
  const [ref, visible] = useReveal()
  const [status, setStatus] = useState(() => getOpenStatus())

  // Keep the open/closed message truthful while the page stays open.
  useEffect(() => {
    const id = window.setInterval(() => setStatus(getOpenStatus()), 30000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section className="section visit" id="visit" ref={ref}>
      <div className={`visit__head reveal ${visible ? 'is-visible' : ''}`}>
        <p className="section-label">05 — Plan Your Visit</p>
        <h2 className="section-title">
          Before You <em>Arrive</em>
        </h2>
        <p className="visit__intro">
          Are we open right now? How do you reach us? Can we host your
          birthday? Everything guests usually ask, answered before you set
          out.
        </p>
      </div>

      <div className="visit__grid">
        <div className="visit__column">
          <article
            className={`visit__card reveal ${visible ? 'is-visible' : ''}`}
            style={{ '--d': '0.08s' }}
          >
            <h3 className="visit__card-title">Today at Nelliy&apos;s</h3>
            <p className={`visit__status is-${status.state}`} role="status">
              <span className="visit__status-dot" aria-hidden="true" />
              {status.message}
            </p>

            <ul className="visit__hours">
              {SERVICE_WINDOWS.map((w) => {
                const isNow = status.state === 'open' && status.window?.key === w.key
                return (
                  <li key={w.key} className={isNow ? 'is-now' : undefined}>
                    <span>{w.label}</span>
                    <span>
                      {w.start} – {w.end}
                      {isNow ? <em> · now</em> : null}
                    </span>
                  </li>
                )
              })}
            </ul>

            <p className="visit__address">
              {CONTACT.addressLines.join(' · ')}
            </p>

            <div className="visit__actions">
              <a className="btn btn--primary" href={CONTACT.phoneHref}>
                Call the restaurant
              </a>
              <a
                className="btn btn--ghost"
                href={CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp us
              </a>
              <a
                className="btn btn--ghost"
                href={CONTACT.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
            </div>
          </article>

          <article
            className={`visit__card reveal ${visible ? 'is-visible' : ''}`}
            style={{ '--d': '0.16s' }}
          >
            <h3 className="visit__card-title">Good to know</h3>
            <ul className="visit__facts">
              {GOOD_TO_KNOW.map((fact) => (
                <li key={fact}>
                  <span className="visit__check" aria-hidden="true">
                    ✓
                  </span>
                  {fact}
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className={`reveal ${visible ? 'is-visible' : ''}`} style={{ '--d': '0.12s' }}>
          <PrivateDining />
        </div>
      </div>

      <div className={`visit__faq reveal ${visible ? 'is-visible' : ''}`} style={{ '--d': '0.2s' }}>
        <h3 className="visit__faq-title">Questions guests ask us</h3>
        <div className="visit__faq-grid">
          {FAQS.map((f) => (
            <details key={f.q} className="visit__faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
