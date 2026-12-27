import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Reservation from '../components/Reservation.jsx'

const FUTURE = '2030-05-20'

async function fillValidForm(user) {
  await user.type(screen.getByLabelText(/first name/i), 'Amara')
  await user.type(screen.getByLabelText(/last name/i), 'Mekonnen')
  await user.type(screen.getByLabelText(/email/i), 'amara@example.com')
  await user.type(screen.getByLabelText(/phone/i), '+251 911 234 567')
  fireEvent.change(screen.getByLabelText(/^date$/i), { target: { value: FUTURE } })
  await user.selectOptions(screen.getByLabelText(/^time$/i), '19:00')
  await user.selectOptions(screen.getByLabelText(/party size/i), '2')
}

describe('Reservation form', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('never claims success for a form that fails validation', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) })
    const user = userEvent.setup()
    render(<Reservation />)

    await user.type(screen.getByLabelText(/first name/i), '   ')
    await user.type(screen.getByLabelText(/last name/i), 'Mekonnen')
    await user.type(screen.getByLabelText(/email/i), 'a@b')
    await user.type(screen.getByLabelText(/phone/i), '+251 911 234 567')
    fireEvent.change(screen.getByLabelText(/^date$/i), { target: { value: '2020-01-01' } })
    await user.click(screen.getByRole('button', { name: /request this table/i }))

    expect(global.fetch).not.toHaveBeenCalled()
    expect(await screen.findByText(/enter your first name/i)).toBeInTheDocument()
    expect(screen.getByText(/valid email address/i)).toBeInTheDocument()
    expect(screen.getByText(/date has passed/i)).toBeInTheDocument()
    expect(screen.queryByText(/request received/i)).toBeNull()
  })

  it('submits a valid request and shows an honest confirmation with a reference', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, reference: 'NLY-20300520-ABCD' }),
    })
    const user = userEvent.setup()
    render(<Reservation />)

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: /request this table/i }))

    expect(await screen.findByRole('heading', { name: 'Request received' })).toBeInTheDocument()
    expect(screen.getByText('NLY-20300520-ABCD')).toBeInTheDocument()
    // The old site said "Reservation Confirmed!" without sending anything.
    expect(screen.queryByText(/reservation confirmed/i)).toBeNull()

    expect(global.fetch).toHaveBeenCalledTimes(1)
    const [url, options] = global.fetch.mock.calls[0]
    expect(url).toBe('/api/reservation')
    expect(options.method).toBe('POST')
    const body = JSON.parse(options.body)
    expect(body.firstName).toBe('Amara')
    expect(body.date).toBe(FUTURE)

    // "Make another request" resets the form completely (old one kept values).
    await user.click(screen.getByRole('button', { name: /make another request/i }))
    expect(screen.getByLabelText(/first name/i)).toHaveValue('')
    expect(screen.getByLabelText(/email/i)).toHaveValue('')
    expect(screen.getByLabelText(/^date$/i)).toHaveValue('')
  })

  it('shows an error with a phone fallback when the network fails', async () => {
    global.fetch.mockRejectedValue(new Error('network down'))
    const user = userEvent.setup()
    render(<Reservation />)

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: /request this table/i }))

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toMatch(/not\s+sent/i)
    expect(screen.getAllByRole('link', { name: /\+251 11 234 5678/i }).length).toBeGreaterThan(0)
    expect(screen.queryByText(/request received/i)).toBeNull()
  })
})
