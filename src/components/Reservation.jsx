import { useRef, useState } from 'react'
import { useReveal } from '../hooks/useReveal.js'
import { CONTACT } from '../content/site.js'
import { TIME_SLOTS, MAX_PARTY, validateReservation, todayIn } from '../lib/validation.js'

const EMPTY = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  date: '',
  time: '19:00',
  partySize: '2',
  notes: '',
  company: '', // honeypot
}

const FIELD_ORDER = ['firstName', 'lastName', 'email', 'phone', 'date', 'time', 'partySize', 'notes']
const LUNCH = TIME_SLOTS.filter((t) => t < '15:00')
const DINNER = TIME_SLOTS.filter((t) => t >= '18:00')

/**
 * Reservation form that really submits: posts to /api/reservation,
 * shows honest success ("request received", not "confirmed"), inline
 * validation shared with the server, and a tel: fallback on failure.
 */
export default function Reservation() {
  const [ref, visible] = useReveal()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [reference, setReference] = useState('')
  const [banner, setBanner] = useState('')
  const firstFieldRef = useRef(null)
  const successRef = useRef(null)
  const today = todayIn()

  const set = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const focusFirstError = (errs) => {
    const key = FIELD_ORDER.find((k) => errs[k])
    if (key) document.getElementById(`res-${key}`)?.focus()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { errors: clientErrors } = validateReservation(form, today)
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors)
      setBanner('')
      focusFirstError(clientErrors)
      return
    }

    setErrors({})
    setBanner('')
    setStatus('sending')
    try {
      const res = await fetch('/api/reservation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.ok) {
        setReference(data.reference || '')
        setStatus('success')
        requestAnimationFrame(() => successRef.current?.focus())
      } else if (data.errors) {
        setErrors(data.errors)
        setStatus('idle')
        setBanner('Please check the highlighted fields.')
        focusFirstError(data.errors)
      } else {
        setStatus('error')
        setBanner(data.error || 'We could not send your request.')
      }
    } catch {
      setStatus('error')
      setBanner('We could not reach the server.')
    }
  }

  const reset = () => {
    setForm(EMPTY)
    setErrors({})
    setBanner('')
    setReference('')
    setStatus('idle')
    requestAnimationFrame(() => firstFieldRef.current?.focus())
  }

  const err = (name) =>
    errors[name] ? (
      <p className="field-error" id={`res-${name}-error`}>
        {errors[name]}
      </p>
    ) : null

  const invalid = (name) => (errors[name] ? 'true' : undefined)
  const describedBy = (name) => (errors[name] ? `res-${name}-error` : undefined)

  return (
    <section className="section reserve" id="reserve" ref={ref}>
      <div className={`reserve__panel reveal ${visible ? 'is-visible' : ''}`}>
        <div className="reserve__info">
          <p className="section-label">06 — Join Us</p>
          <h2 className="section-title">
            Reserve Your <em>Table</em>
          </h2>
          <div className="divider" aria-hidden="true" />
          <p className="reserve__para">
            Walk-ins are always welcome, but a reservation ensures your evening
            is as unhurried as our cooking.
          </p>

          <dl className="reserve__facts">
            <div>
              <dt>Open daily</dt>
              <dd>Lunch {CONTACT.hours.lunch}</dd>
              <dd>Dinner {CONTACT.hours.dinner}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{CONTACT.addressLines[0]}</dd>
              <dd>{CONTACT.addressLines[1]}</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>
                <a className="reserve__phone" href={CONTACT.phoneHref}>
                  {CONTACT.phoneDisplay}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="reserve__formwrap">
          {status === 'success' ? (
            <div className="reserve__success" role="status" ref={successRef} tabIndex={-1}>
              <span className="reserve__check" aria-hidden="true">
                ✓
              </span>
              <h3>Request received</h3>
              <p>
                Reference <b>{reference}</b>. We&apos;ll call{' '}
                <b>{form.phone}</b> within 30 minutes to confirm your table.
              </p>
              <p className="reserve__note">
                Not confirmed yet? If you don&apos;t hear from us, call{' '}
                <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a>.
              </p>
              <button type="button" className="btn btn--ghost" onClick={reset}>
                Make another request
              </button>
            </div>
          ) : (
            <form className="reserve__form" onSubmit={handleSubmit} noValidate>
              {status === 'error' && (
                <div className="field-banner" role="alert">
                  <p>
                    {banner} Your request was <b>not</b> sent — please try again
                    or <a href={CONTACT.phoneHref}>call {CONTACT.phoneDisplay}</a>.
                  </p>
                </div>
              )}
              {status === 'idle' && banner && (
                <div className="field-banner" role="alert">
                  <p>{banner}</p>
                </div>
              )}

              <div className="reserve__row">
                <div className="field">
                  <label htmlFor="res-firstName">First name</label>
                  <input
                    ref={firstFieldRef}
                    id="res-firstName"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="Amara"
                    value={form.firstName}
                    onChange={set}
                    aria-invalid={invalid('firstName')}
                    aria-describedby={describedBy('firstName')}
                  />
                  {err('firstName')}
                </div>
                <div className="field">
                  <label htmlFor="res-lastName">Last name</label>
                  <input
                    id="res-lastName"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Mekonnen"
                    value={form.lastName}
                    onChange={set}
                    aria-invalid={invalid('lastName')}
                    aria-describedby={describedBy('lastName')}
                  />
                  {err('lastName')}
                </div>
              </div>

              <div className="reserve__row">
                <div className="field">
                  <label htmlFor="res-email">Email</label>
                  <input
                    id="res-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={set}
                    aria-invalid={invalid('email')}
                    aria-describedby={describedBy('email')}
                  />
                  {err('email')}
                </div>
                <div className="field">
                  <label htmlFor="res-phone">Phone</label>
                  <input
                    id="res-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+251 …"
                    value={form.phone}
                    onChange={set}
                    aria-invalid={invalid('phone')}
                    aria-describedby={describedBy('phone')}
                  />
                  {err('phone')}
                </div>
              </div>

              <div className="reserve__row">
                <div className="field">
                  <label htmlFor="res-date">Date</label>
                  <input
                    id="res-date"
                    name="date"
                    type="date"
                    min={today}
                    value={form.date}
                    onChange={set}
                    aria-invalid={invalid('date')}
                    aria-describedby={describedBy('date')}
                  />
                  {err('date')}
                </div>
                <div className="field">
                  <label htmlFor="res-time">Time</label>
                  <select
                    id="res-time"
                    name="time"
                    value={form.time}
                    onChange={set}
                    aria-invalid={invalid('time')}
                    aria-describedby={describedBy('time')}
                  >
                    <optgroup label="Lunch">
                      {LUNCH.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Dinner">
                      {DINNER.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  {err('time')}
                </div>
              </div>

              <div className="field">
                <label htmlFor="res-partySize">Party size</label>
                <select
                  id="res-partySize"
                  name="partySize"
                  value={form.partySize}
                  onChange={set}
                  aria-invalid={invalid('partySize')}
                  aria-describedby={describedBy('partySize')}
                >
                  {Array.from({ length: MAX_PARTY }, (_, i) => String(i + 1)).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === '1' ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
                <p className="field-hint">
                  Parties of {MAX_PARTY + 1}+?{' '}
                  <a href={CONTACT.phoneHref}>Call {CONTACT.phoneDisplay}</a>.
                </p>
                {err('partySize')}
              </div>

              <div className="field">
                <label htmlFor="res-notes">Anything we should know? (optional)</label>
                <textarea
                  id="res-notes"
                  name="notes"
                  rows={3}
                  maxLength={500}
                  placeholder="Birthday, allergies, high chair…"
                  value={form.notes}
                  onChange={set}
                  aria-invalid={invalid('notes')}
                  aria-describedby={describedBy('notes')}
                />
                {err('notes')}
              </div>

              {/* Honeypot — hidden from real users and assistive tech */}
              <div className="reserve__hp" aria-hidden="true">
                <label htmlFor="res-company">Company</label>
                <input
                  id="res-company"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.company}
                  onChange={set}
                />
              </div>

              <button
                type="submit"
                className="btn btn--primary reserve__submit"
                disabled={status === 'sending'}
                aria-busy={status === 'sending'}
              >
                {status === 'sending' ? 'Sending…' : 'Request this table →'}
              </button>
              <p className="reserve__fineprint">
                We confirm every booking by phone. Lunch 12:00–15:00 · Dinner
                18:00–22:30.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
