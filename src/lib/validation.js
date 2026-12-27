/**
 * Reservation validation shared by the browser form and the API
 * (api/reservation.js), so the client and server can never disagree.
 */

export const TIME_SLOTS = [
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
]

export const MAX_PARTY = 8

const NAME_RE = /^[\p{L}][\p{L}\s'’.-]*$/u
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/** Today's date (YYYY-MM-DD) in the restaurant's timezone. */
export function todayIn(timeZone = 'Africa/Nairobi') {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function nameError(label, value) {
  if (!value) return `Please enter your ${label}.`
  if (value.length < 2 || value.length > 50 || !NAME_RE.test(value)) {
    return `Use 2–50 letters for your ${label} (spaces, hyphens and apostrophes are fine).`
  }
  return ''
}

/**
 * @param {object} input raw form payload
 * @param {string} today YYYY-MM-DD used as the minimum date
 * @returns {{ errors: Record<string,string>, value: object }}
 */
export function validateReservation(input = {}, today = todayIn()) {
  const errors = {}
  const str = (v) => (typeof v === 'string' ? v.trim() : '')

  const value = {
    firstName: str(input.firstName),
    lastName: str(input.lastName),
    email: str(input.email),
    phone: str(input.phone),
    date: str(input.date),
    time: str(input.time),
    partySize: Number(input.partySize),
    notes: str(input.notes),
  }

  const firstErr = nameError('first name', value.firstName)
  if (firstErr) errors.firstName = firstErr

  const lastErr = nameError('last name', value.lastName)
  if (lastErr) errors.lastName = lastErr

  if (!value.email) {
    errors.email = 'Please enter your email so we can send a receipt.'
  } else if (value.email.length > 254 || !EMAIL_RE.test(value.email)) {
    errors.email = 'Enter a valid email address, like you@example.com.'
  }

  if (!value.phone) {
    errors.phone = 'We confirm by phone — please add a phone number.'
  } else if (!PHONE_RE.test(value.phone) || (value.phone.match(/\d/g) || []).length < 7) {
    errors.phone = 'Enter a valid phone number (at least 7 digits).'
  }

  if (!value.date) {
    errors.date = 'Choose a date for your visit.'
  } else if (!DATE_RE.test(value.date)) {
    errors.date = 'Use a valid date.'
  } else if (value.date < today) {
    errors.date = 'That date has passed — pick today or a future date.'
  }

  if (!value.time) {
    errors.time = 'Choose a sitting time.'
  } else if (!TIME_SLOTS.includes(value.time)) {
    errors.time = 'Pick a lunch or dinner time from the list.'
  }

  if (!Number.isInteger(value.partySize) || value.partySize < 1 || value.partySize > MAX_PARTY) {
    errors.partySize = `Choose a party size between 1 and ${MAX_PARTY}.`
  }

  if (value.notes.length > 500) {
    errors.notes = 'Please keep the note under 500 characters.'
  }

  return { errors, value }
}
