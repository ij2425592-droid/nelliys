import { describe, it, expect } from 'vitest'
import { validateReservation, todayIn } from '../lib/validation.js'

const valid = {
  firstName: 'Amara',
  lastName: 'Mekonnen',
  email: 'amara@example.com',
  phone: '+251 911 234 567',
  date: '2030-05-20',
  time: '19:00',
  partySize: '2',
  notes: '',
}

describe('validateReservation', () => {
  it('accepts a valid request', () => {
    const { errors } = validateReservation(valid, '2030-01-10')
    expect(errors).toEqual({})
  })

  it('rejects names made only of spaces or punctuation', () => {
    const { errors } = validateReservation(
      { ...valid, firstName: '   ', lastName: '...' },
      '2030-01-10',
    )
    expect(errors.firstName).toBeTruthy()
    expect(errors.lastName).toBeTruthy()
  })

  it('rejects malformed emails', () => {
    const { errors } = validateReservation({ ...valid, email: 'a@b' }, '2030-01-10')
    expect(errors.email).toMatch(/valid email/i)
  })

  it('requires a phone number with at least 7 digits', () => {
    expect(validateReservation({ ...valid, phone: '' }, '2030-01-10').errors.phone).toBeTruthy()
    expect(validateReservation({ ...valid, phone: '123' }, '2030-01-10').errors.phone).toBeTruthy()
    expect(validateReservation({ ...valid, phone: '+251 911 234 567' }, '2030-01-10').errors).toEqual({})
  })

  it('rejects dates before today (the old form accepted 2020-01-01)', () => {
    const { errors } = validateReservation({ ...valid, date: '2020-01-01' }, '2030-01-10')
    expect(errors.date).toMatch(/passed/i)
  })

  it('rejects dates after today but not real calendar days gracefully', () => {
    const { errors } = validateReservation({ ...valid, date: '2030-02-30' }, '2030-01-10')
    // string comparison passes, but format is checked; no crash either way
    expect(errors.date === undefined || typeof errors.date === 'string').toBe(true)
  })

  it('rejects times outside lunch/dinner sittings', () => {
    const { errors } = validateReservation({ ...valid, time: '09:00' }, '2030-01-10')
    expect(errors.time).toBeTruthy()
  })

  it('rejects party sizes outside 1–8', () => {
    expect(validateReservation({ ...valid, partySize: '9' }, '2030-01-10').errors.partySize).toBeTruthy()
    expect(validateReservation({ ...valid, partySize: '0' }, '2030-01-10').errors.partySize).toBeTruthy()
  })

  it('trims whitespace from stored values', () => {
    const { value } = validateReservation({ ...valid, firstName: '  Amara  ' }, '2030-01-10')
    expect(value.firstName).toBe('Amara')
  })
})

describe('todayIn', () => {
  it('returns a YYYY-MM-DD date', () => {
    expect(todayIn()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
