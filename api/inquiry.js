/**
 * Private-event inquiry endpoint (birthdays, family & corporate
 * gatherings at Nelliy's). Mirrors api/reservation.js:
 * validates with the shared rules (src/lib/validation.js), rate-limits
 * per IP, ignores honeypot submissions, and forwards to
 * RESERVATION_WEBHOOK_URL (same inbox as table bookings, tagged
 * type: 'private-event') or logs to the Vercel function logs.
 */
import { validateInquiry, todayIn } from '../src/lib/validation.js'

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
  return `EVT-${stamp}-${rand}`
}

/**
 * @param {object} payload parsed request body
 * @param {string} ip client address for rate limiting
 * @returns {Promise<{status: number, body: object}>}
 */
export async function handleInquiry(payload, ip = 'unknown') {
  if (rateLimited(ip)) {
    return {
      status: 429,
      body: { ok: false, error: 'Too many requests — please call us to plan your event.' },
    }
  }

  // Honeypot: real users never see the hidden "company" field.
  if (payload && typeof payload.company === 'string' && payload.company.trim() !== '') {
    return { status: 200, body: { ok: true, reference: makeReference() } }
  }

  const { errors, value } = validateInquiry(payload || {}, todayIn())
  if (Object.keys(errors).length > 0) {
    return { status: 400, body: { ok: false, errors } }
  }

  const reference = makeReference()
  const record = {
    ...value,
    type: 'private-event',
    reference,
    receivedAt: new Date().toISOString(),
  }

  // Best-effort local log (on Vercel, /tmp is the only writable path).
  try {
    const fs = await import('node:fs')
    fs.appendFileSync('/tmp/nelliys-inquiries.jsonl', `${JSON.stringify(record)}\n`)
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
      if (!res.ok) console.error('inquiry webhook failed:', res.status)
    } catch (err) {
      console.error('inquiry webhook error:', err)
    }
  } else {
    console.log('event inquiry received:', JSON.stringify(record))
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
  const { status, body } = await handleInquiry(payload || {}, ip)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}
