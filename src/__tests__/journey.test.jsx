import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import CinematicJourney, { journeyFrame } from '../components/CinematicJourney.jsx'

/** The global test setup forces prefers-reduced-motion ON; flip it per test. */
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

describe('journeyFrame (scroll progress → overlay timing)', () => {
  it('starts on the street with the menu hidden', () => {
    const f = journeyFrame(0)
    expect(f.menuOpacity).toBe(0)
    expect(f.doorwayFlash).toBe(0)
    expect(f.hint).toBe(1)
    expect(f.captions[0]).toBe(1)
  })

  it('flashes through the doorway at the crossing point', () => {
    expect(journeyFrame(0.3).doorwayFlash).toBeGreaterThan(0.8)
    expect(journeyFrame(0.45).doorwayFlash).toBe(0)
  })

  it('shows the dining-room caption inside, then the dish caption', () => {
    expect(journeyFrame(0.5).captions[1]).toBe(1)
    expect(journeyFrame(0.72).captions[2]).toBe(1)
  })

  it('settles at the table, then rises the menu page', () => {
    expect(journeyFrame(0.85).captions[3]).toBe(1)
    const end = journeyFrame(1)
    expect(end.menuOpacity).toBe(1)
    expect(end.menuLift).toBe(0)
    expect(end.hint).toBe(0)
  })
})

describe('CinematicJourney render', () => {
  beforeEach(() => {
    window.matchMedia = motionMock(false)
  })

  afterEach(() => {
    window.matchMedia = motionMock(true)
  })

  it('renders the journey with the full menu list (jsdom has no WebGL, so the static fallback shows)', () => {
    const { container } = render(<CinematicJourney />)

    expect(container.querySelector('.journey')).toBeTruthy()
    // Finale menu carries every dish with its price.
    expect(screen.getByText('Doro Wat')).toBeInTheDocument()
    expect(screen.getAllByText(/ETB \d+/).length).toBeGreaterThanOrEqual(7)
    expect(
      screen.getByRole('button', { name: /explore the full menu/i }),
    ).toBeInTheDocument()
  })

  it('reduced-motion visitors get a static exterior + menu, no scroll trap', () => {
    window.matchMedia = motionMock(true)
    const { container } = render(<CinematicJourney />)

    expect(container.querySelector('.journey--static')).toBeTruthy()
    expect(screen.queryByText(/scroll to step inside/i)).toBeNull()
    expect(screen.getByRole('heading', { name: /tonight/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /reserve a table/i }),
    ).toBeInTheDocument()
  })
})
