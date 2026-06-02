import { useState } from 'react'
import { useReveal } from '../hooks/useReveal'
import styles from './Reservation.module.css'

export default function Reservation() {
  const [ref, visible] = useReveal()
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    date: '', time: '19:00', guests: '2 Guests',
  })

  const handleChange = (e) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <section className={`section ${styles.section}`} id="reserve" ref={ref}>
      <div className={`${styles.inner} glass-card reveal ${visible ? 'visible' : ''}`}>
        {/* Left info */}
        <div className={styles.info}>
          <div className="section-label">Join Us</div>
          <h2 className="section-title" style={{ fontSize: 'clamp(2rem,3.5vw,3rem)' }}>
            Reserve Your <em>Table</em>
          </h2>
          <div className="divider" />
          <p className={styles.para}>
            Walk-ins are always welcome, but a reservation ensures your evening
            is as unhurried as our cooking.
          </p>
          <div className={styles.infoBlocks}>
            <div>
              <span className={styles.infoLabel}>Open Daily</span>
              <p>Lunch&nbsp;&nbsp;12:00 – 15:00</p>
              <p>Dinner&nbsp;&nbsp;18:00 – 22:30</p>
            </div>
            <div>
              <span className={styles.infoLabel}>Location</span>
              <p>Bole Road, Kirkos</p>
              <p>Addis Ababa, Ethiopia</p>
            </div>
            <div>
              <span className={styles.infoLabel}>Contact</span>
              <p>+251 11 234 5678</p>
              <p>hello@nelliys.com</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className={styles.formWrap}>
          {sent ? (
            <div className={styles.success}>
              <div className={styles.successIcon}>✓</div>
              <h3>Reservation Confirmed!</h3>
              <p>We look forward to welcoming you. A confirmation has been sent to {form.email}.</p>
              <button className="btn-ghost" onClick={() => setSent(false)}>
                Make Another Reservation
              </button>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.row}>
                <div className="form-group">
                  <label>First Name</label>
                  <input name="firstName" placeholder="Amara" value={form.firstName} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input name="lastName" placeholder="Mekonnen" value={form.lastName} onChange={handleChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>Email</label>
                <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              </div>
              <div className={styles.row}>
                <div className="form-group">
                  <label>Date</label>
                  <input name="date" type="date" value={form.date} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <select name="time" value={form.time} onChange={handleChange}>
                    {['12:00','12:30','13:00','13:30','14:00','18:00','18:30','19:00','19:30','20:00','20:30','21:00'].map(t =>
                      <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Party Size</label>
                <select name="guests" value={form.guests} onChange={handleChange}>
                  {['1 Guest','2 Guests','3 Guests','4 Guests','5–8 Guests','Large Group (9+)'].map(g =>
                    <option key={g}>{g}</option>)}
                </select>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', padding: '1rem' }}>
                Confirm Reservation →
              </button>
            </form>
          )}
        </div>

        {/* decorative glow */}
        <div className={styles.glow} />
      </div>
    </section>
  )
}
