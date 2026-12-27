/**
 * Reservation endpoint.
 * - On Vercel this runs as a serverless function (api/ directory).
 * - Locally the same handleReservation() is mounted by vite.config.js,
 *   so `npm run dev` and `npm run preview` behave like production.
 *
 * Configure RESERVATION_WEBHOOK_URL (Formspree, Make, Zapier, a Telegram
 * bridge, …) to actually receive bookings. Without it, bookings are logged
 * to the Vercel function logs.
 */
import { validateReservation, todayIn } from '../src/lib/validation.js'

const WINDOW_MS = 15 * 60 * 1000
const MAX_REQUESTS = 8
const hits = new Map()

function rateLimited(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  list.push(now)
  hits.set(ip, list)
  return list.length > MAX_REQUESTS
}

function makeReference() {
  const d = new Date()
  const stamp =
    `${d.getFullYear()}` +
    `${String(d.getMonth() + 1).padStart(2, '0')}` +
    `${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `NLY-${stamp}-${rand}`
}

/**
 * @param {object} payload parsed request body
 * @param {string} ip client address for rate limiting
 * @returns {Promise<{status: number, body: object}>}
 */
export async function handleReservation(payload, ip = 'unknown') {
  if (rateLimited(ip)) {
    return {
      status: 429,
      body: { ok: false, error: 'Too many requests — please call us to book.' },
    }
  }

  // Honeypot: real users never see the hidden "company" field.
  // Pretend success so bots learn nothing, store nothing.
  if (payload && typeof payload.company === 'string' && payload.company.trim() !== '') {
    return { status: 200, body: { ok: true, reference: makeReference() } }
  }

  const { errors, value } = validateReservation(payload || {}, todayIn())
  if (Object.keys(errors).length > 0) {
    return { status: 400, body: { ok: false, errors } }
  }

  const reference = makeReference()
  const record = { ...value, reference, receivedAt: new Date().toISOString() }

  // Best-effort local log (on Vercel, /tmp is the only writable path).
  try {
    const fs = await import('node:fs')
    fs.appendFileSync('/tmp/nelliys-bookings.jsonl', `${JSON.stringify(record)}\n`)
  } catch {
    /* ignore — logging is best-effort */
  }

  const url = process.env.RESERVATION_WEBHOOK_URL
  if (url) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      })
      if (!res.ok) console.error('reservation webhook failed:', res.status)
    } catch (err) {
      console.error('reservation webhook error:', err)
    }
  } else {
    console.log('reservation received:', JSON.stringify(record))
  }

  return { status: 200, body: { ok: true, reference } }
}

/** Vercel serverless entry point. */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
    return
  }
  let payload = req.body
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload)
    } catch {
      payload = {}
    }
  }
  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  const { status, body } = await handleReservation(payload || {}, ip)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}
