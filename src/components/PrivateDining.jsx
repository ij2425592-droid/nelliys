import { useRef, useState } from 'react'
import { CONTACT } from '../content/site.js'
import {
  EVENT_OCCASIONS,
  MAX_EVENT_GUESTS,
  validateInquiry,
  todayIn,
} from '../lib/validation.js'

const EMPTY = {
  name: '',
  phone: '',
  email: '',
  date: '',
  guests: '',
  occasion: '',
  notes: '',
  company: '', // honeypot
}

const FIELD_ORDER = ['name', 'phone', 'email', 'date', 'guests', 'occasion', 'notes']

/**
 * Private-dining / celebration inquiry form (Plan-a-Visit section).
 * Posts to /api/inquiry with the same honest-success pattern as the
 * reservation form: "inquiry received" + reference, never a fake
 * confirmation. Groups above the reservation party limit land here.
 */
export default function PrivateDining() {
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
    if (key) document.getElementById(`evt-${key}`)?.focus()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { errors: clientErrors } = validateInquiry(form, today)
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
      const res = await fetch('/api/inquiry', {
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
        setBanner(data.error || 'We could not send your inquiry.')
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
      <p className="field-error" id={`evt-${name}-error`}>
        {errors[name]}
      </p>
    ) : null

  const invalid = (name) => (errors[name] ? 'true' : undefined)
  const describedBy = (name) => (errors[name] ? `evt-${name}-error` : undefined)

  return (
    <div className="event-card">
      <h3 className="event-card__title">Private dining &amp; celebrations</h3>
      <p className="event-card__intro">
        Birthdays, family feasts and work gatherings around a shared mesob —
        tell us the date, headcount and occasion and we&apos;ll call to plan
        the details.
      </p>

      {status === 'success' ? (
        <div className="reserve__success" role="status" ref={successRef} tabIndex={-1}>
          <span className="reserve__check" aria-hidden="true">
            ✓
          </span>
          <h3>Inquiry received</h3>
          <p>
            Reference <b>{reference}</b>. We&apos;ll call <b>{form.phone}</b> to
            plan your {form.occasion.toLowerCase()} for {form.guests}{' '}
            {form.guests === '1' ? 'guest' : 'guests'}.
          </p>
          <p className="reserve__note">
            Prefer to talk now? Call{' '}
            <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a>.
          </p>
          <button type="button" className="btn btn--ghost" onClick={reset}>
            Send another inquiry
          </button>
        </div>
      ) : (
        <form className="reserve__form" onSubmit={handleSubmit} noValidate>
          {status === 'error' && (
            <div className="field-banner" role="alert">
              <p>
                {banner} Your inquiry was <b>not</b> sent — please try again or{' '}
                <a href={CONTACT.phoneHref}>call {CONTACT.phoneDisplay}</a>.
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
              <label htmlFor="evt-name">Your name</label>
              <input
                ref={firstFieldRef}
                id="evt-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Amara Mekonnen"
                value={form.name}
                onChange={set}
                aria-invalid={invalid('name')}
                aria-describedby={describedBy('name')}
              />
              {err('name')}
            </div>
            <div className="field">
              <label htmlFor="evt-phone">Phone</label>
              <input
                id="evt-phone"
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
              <label htmlFor="evt-date">Preferred date</label>
              <input
                id="evt-date"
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
              <label htmlFor="evt-guests">Guests</label>
              <input
                id="evt-guests"
                name="guests"
                type="number"
                min="1"
                max={MAX_EVENT_GUESTS}
                inputMode="numeric"
                placeholder="12"
                value={form.guests}
                onChange={set}
                aria-invalid={invalid('guests')}
                aria-describedby={describedBy('guests')}
              />
              {err('guests')}
            </div>
          </div>

          <div className="field">
            <label htmlFor="evt-occasion">Occasion</label>
            <select
              id="evt-occasion"
              name="occasion"
              value={form.occasion}
              onChange={set}
              aria-invalid={invalid('occasion')}
              aria-describedby={describedBy('occasion')}
            >
              <option value="" disabled>
                Choose an occasion
              </option>
              {EVENT_OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            {err('occasion')}
          </div>

          <div className="field">
            <label htmlFor="evt-email">Email (optional)</label>
            <input
              id="evt-email"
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
            <label htmlFor="evt-notes">Anything we should know? (optional)</label>
            <textarea
              id="evt-notes"
              name="notes"
              rows={3}
              maxLength={500}
              placeholder="Cake, decorations, budget range…"
              value={form.notes}
              onChange={set}
              aria-invalid={invalid('notes')}
              aria-describedby={describedBy('notes')}
            />
            {err('notes')}
          </div>

          {/* Honeypot — hidden from real users and assistive tech */}
          <div className="reserve__hp" aria-hidden="true">
            <label htmlFor="evt-company">Company</label>
            <input
              id="evt-company"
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
            {status === 'sending' ? 'Sending…' : 'Ask about your event →'}
          </button>
          <p className="reserve__fineprint">
            For everyday tables of 1–8, use the{' '}
            <a href="#reserve">reservation form</a> below.
          </p>
        </form>
      )}
    </div>
  )
}
