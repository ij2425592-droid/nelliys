import { render, screen, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import CinematicEntry from '../components/CinematicEntry.jsx'

/** The global test setup forces prefers-reduced-motion ON; these
 *  tests need the animated path, so flip the mock per-test. */
function motionMock(reduced) {
  return vi.fn().mockImplementation((query) => ({
    matches: /prefers-reduced-motion: reduce/.test(query) ? reduced : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

describe('CinematicEntry', () => {
  beforeEach(() => {
    window.matchMedia = motionMock(false)
    vi.useFakeTimers()
  })

  afterEach(() => {
    window.matchMedia = motionMock(true)
    vi.useRealTimers()
  })

  it('travels street → dining room → table, then offers the menu', () => {
    const onFinish = vi.fn()
    render(<CinematicEntry onFinish={onFinish} />)

    // The sr-only live region repeats each caption, so match the
    // visible caption element itself.
    const caption = (re) =>
      screen.getByText(
        (_, el) => el?.className === 'cine__title' && re.test(el.textContent),
      )

    expect(caption(/welcome to nelliy/i)).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(4300)
    })
    expect(caption(/the dining room/i)).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(3300)
    })
    expect(caption(/take a seat/i)).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(3300)
    })
    expect(screen.getByRole('heading', { name: /tonight/i })).toBeInTheDocument()
    expect(screen.getByText('Doro Wat')).toBeInTheDocument()
    expect(screen.getByText('ETB 480')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /explore the full menu/i }))
    act(() => {
      vi.advanceTimersByTime(700)
    })
    expect(onFinish).toHaveBeenCalledWith('#menu')
  })

  it('Skip intro finishes without a scroll target', () => {
    const onFinish = vi.fn()
    render(<CinematicEntry onFinish={onFinish} />)

    fireEvent.click(screen.getByRole('button', { name: /skip intro/i }))
    act(() => {
      vi.advanceTimersByTime(700)
    })
    expect(onFinish).toHaveBeenCalledWith(undefined)
  })

  it('Escape skips the entrance', () => {
    const onFinish = vi.fn()
    render(<CinematicEntry onFinish={onFinish} />)

    fireEvent.keyDown(window, { key: 'Escape' })
    act(() => {
      vi.advanceTimersByTime(700)
    })
    expect(onFinish).toHaveBeenCalledWith(undefined)
  })

  it('reduced-motion visitors land straight on the menu frame', () => {
    vi.useRealTimers()
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
    render(<CinematicEntry onFinish={vi.fn()} />)

    expect(screen.getByRole('heading', { name: /tonight/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /skip intro/i })).toBeNull()
  })
})
