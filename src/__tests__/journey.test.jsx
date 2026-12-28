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

describe('journeyFrame (scroll progress → camera)', () => {
  it('starts on the street with the menu hidden', () => {
    const f = journeyFrame(0)
    expect(f.stages[0].opacity).toBe(1)
    expect(f.stages[4].opacity).toBe(0)
    expect(f.hint).toBe(1)
    expect(f.captions[0]).toBe(1)
  })

  it('rushes through the doorway mid-zoom (blur + fade into interior)', () => {
    const f = journeyFrame(0.24)
    expect(f.stages[0].opacity).toBeLessThan(1)
    expect(f.stages[0].filter).toContain('blur(')
    expect(f.stages[1].opacity).toBeGreaterThan(0)
  })

  it('is inside the dining room, then on the dish', () => {
    const inside = journeyFrame(0.36)
    expect(inside.stages[1].opacity).toBe(1)
    expect(inside.stages[2].opacity).toBe(0)
    expect(inside.captions[1]).toBe(1)

    const dish = journeyFrame(0.64)
    expect(dish.stages[2].opacity).toBe(1)
    expect(dish.captions[2]).toBeGreaterThan(0.9)
  })

  it('settles at the table, darkening toward the menu page', () => {
    const table = journeyFrame(0.82)
    expect(table.stages[3].opacity).toBe(1)
    expect(table.captions[3]).toBeGreaterThan(0.9)

    const end = journeyFrame(1)
    expect(end.stages[4].opacity).toBe(1)
    expect(end.stages[3].filter).toContain('brightness(0.250)')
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

  it('renders the walk-in scenes, captions, hint and the full menu list', () => {
    const { container } = render(<CinematicJourney />)

    expect(container.querySelector('.journey')).toBeTruthy()
    expect(screen.getByText(/scroll to step inside/i)).toBeInTheDocument()
    expect(screen.getByText(/the dining room/i)).toBeInTheDocument()
    expect(screen.getByText(/take your seat/i)).toBeInTheDocument()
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
