import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Visit from '../components/Visit.jsx'
import PrivateDining from '../components/PrivateDining.jsx'
import Menu from '../components/Menu.jsx'
import { getOpenStatus } from '../lib/openStatus.js'
import { validateInquiry } from '../lib/validation.js'
import { handleInquiry } from '../../api/inquiry.js'

const FUTURE = '2030-05-20'

/* Addis Ababa is UTC+3 year-round, so these UTC times map cleanly. */
describe('getOpenStatus (Africa/Addis_Ababa)', () => {
  it('before lunch: opens today at 12:00', () => {
    const s = getOpenStatus(new Date('2030-01-01T08:30:00Z')) // 11:30 local
    expect(s.state).toBe('closed')
    expect(s.message).toMatch(/opens today at 12:00/i)
  })

  it('during lunch: open now until 15:00', () => {
    const s = getOpenStatus(new Date('2030-01-01T09:30:00Z')) // 12:30 local
    expect(s.state).toBe('open')
    expect(s.window.key).toBe('lunch')
    expect(s.message).toMatch(/open now · lunch until 15:00/i)
  })

  it('between sittings: dinner from 18:00', () => {
    const s = getOpenStatus(new Date('2030-01-01T13:00:00Z')) // 16:00 local
    expect(s.state).toBe('between')
    expect(s.message).toMatch(/between sittings · dinner from 18:00/i)
  })

  it('during dinner: open now until 22:30', () => {
    const s = getOpenStatus(new Date('2030-01-01T16:00:00Z')) // 19:00 local
    expect(s.state).toBe('open')
    expect(s.window.key).toBe('dinner')
    expect(s.message).toMatch(/open now · dinner until 22:30/i)
  })

  it('after dinner: closed, opens tomorrow at 12:00', () => {
    const s = getOpenStatus(new Date('2030-01-01T20:00:00Z')) // 23:00 local
    expect(s.state).toBe('closed')
    expect(s.message).toMatch(/closed · opens tomorrow at 12:00/i)
  })
})

describe('validateInquiry', () => {
  const valid = {
    name: 'Amara Mekonnen',
    phone: '+251 911 234 567',
    email: '',
    date: FUTURE,
    guests: '12',
    occasion: 'Birthday',
    notes: '',
  }

  it('accepts a valid inquiry without an email', () => {
    const { errors, value } = validateInquiry(valid, '2030-01-10')
    expect(errors).toEqual({})
    expect(value.guests).toBe(12)
  })

  it('rejects past dates, unknown occasions and oversized groups', () => {
    const past = validateInquiry({ ...valid, date: '2020-01-01' }, '2030-01-10')
    expect(past.errors.date).toMatch(/passed/i)
    const occ = validateInquiry({ ...valid, occasion: 'Just because' }, '2030-01-10')
    expect(occ.errors.occasion).toBeTruthy()
    const big = validateInquiry({ ...valid, guests: '41' }, '2030-01-10')
    expect(big.errors.guests).toBeTruthy()
  })

  it('requires a callable phone number', () => {
    expect(validateInquiry({ ...valid, phone: '12' }, '2030-01-10').errors.phone).toBeTruthy()
  })

  it('validates the optional email only when given', () => {
    expect(validateInquiry({ ...valid, email: 'a@b' }, '2030-01-10').errors.email).toBeTruthy()
    expect(
      validateInquiry({ ...valid, email: 'amara@example.com' }, '2030-01-10').errors,
    ).toEqual({})
  })
})

describe('/api/inquiry handler', () => {
  const valid = {
    name: 'Amara Mekonnen',
    phone: '+251 911 234 567',
    email: '',
    date: FUTURE,
    guests: 12,
    occasion: 'Birthday',
    notes: '',
  }

  it('accepts a valid inquiry and returns an EVT reference', async () => {
    const res = await handleInquiry(valid, 'test-valid-1')
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(res.body.reference).toMatch(/^EVT-/)
  })

  it('rejects invalid payloads with field errors', async () => {
    const res = await handleInquiry({ ...valid, guests: 99 }, 'test-invalid-1')
    expect(res.status).toBe(400)
    expect(res.body.errors.guests).toBeTruthy()
  })

  it('honeypot submissions pretend success and skip validation', async () => {
    const res = await handleInquiry({ company: 'spam' }, 'test-bot-1')
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
  })
})

describe('Visit section', () => {
  it('shows a live status, tap-to-call/WhatsApp/directions links and the FAQ', () => {
    render(<Visit />)

    expect(screen.getByRole('status').textContent).toMatch(
      /open now|opens|between sittings|closed/i,
    )
    expect(screen.getByRole('link', { name: /call the restaurant/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/^tel:/),
    )
    expect(screen.getByRole('link', { name: /whatsapp/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/wa\.me/),
    )
    expect(screen.getByRole('link', { name: /get directions/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/google\.com\/maps/),
    )
    expect(screen.getByText(/do i need a reservation\?/i)).toBeInTheDocument()
    expect(screen.getByText(/vegan or fasting dishes\?/i)).toBeInTheDocument()
  })
})

describe('PrivateDining form', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  async function fillValid(user) {
    await user.type(screen.getByLabelText(/your name/i), 'Amara Mekonnen')
    await user.type(screen.getByLabelText(/^phone$/i), '+251 911 234 567')
    fireEvent.change(screen.getByLabelText(/preferred date/i), {
      target: { value: FUTURE },
    })
    await user.type(screen.getByLabelText(/^guests$/i), '12')
    await user.selectOptions(screen.getByLabelText(/^occasion$/i), 'Birthday')
  }

  it('never sends an incomplete inquiry', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) })
    const user = userEvent.setup()
    render(<PrivateDining />)

    await user.click(screen.getByRole('button', { name: /ask about your event/i }))
    expect(global.fetch).not.toHaveBeenCalled()
    expect(await screen.findByText(/enter your name/i)).toBeInTheDocument()
    expect(screen.queryByText(/inquiry received/i)).toBeNull()
  })

  it('submits to /api/inquiry and shows an honest confirmation', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, reference: 'EVT-20300520-ABCD' }),
    })
    const user = userEvent.setup()
    render(<PrivateDining />)
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /ask about your event/i }))

    expect(await screen.findByRole('heading', { name: 'Inquiry received' })).toBeInTheDocument()
    expect(screen.getByText('EVT-20300520-ABCD')).toBeInTheDocument()

    const [, options] = global.fetch.mock.calls[0]
    const body = JSON.parse(options.body)
    expect(global.fetch).toHaveBeenCalledWith('/api/inquiry', expect.anything())
    expect(body.guests).toBe('12')
    expect(body.occasion).toBe('Birthday')
    expect(body.date).toBe(FUTURE)
  })
})

describe('Menu search', () => {
  it('filters by text, shows a count, clears, and recovers from no matches', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    const search = screen.getByLabelText(/search dishes/i)

    await user.type(search, 'kitfo')
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: /kitfo/i })).toBeInTheDocument()
    expect(screen.getByText(/1 dish shown/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear search/i }))
    expect(screen.getAllByRole('article')).toHaveLength(7)

    await user.type(search, 'zzzz')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
    expect(screen.getByRole('heading', { name: /no dishes match/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /show the full menu/i }))
    expect(screen.getAllByRole('article')).toHaveLength(7)
    expect(search).toHaveValue('')
  })

  it('search composes with the category filter', async () => {
    const user = userEvent.setup()
    render(<Menu />)

    await user.click(screen.getByRole('button', { name: 'Vegan & Fasting' }))
    await user.type(screen.getByLabelText(/search dishes/i), 'chickpea')
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: /shiro/i })).toBeInTheDocument()
  })
})
