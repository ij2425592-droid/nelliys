import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

/**
 * Deterministic jsdom environment:
 *  - prefers-reduced-motion: ON  → preloader, cursor, showcase and
 *    count-ups take their instant/skip paths (stable snapshots)
 *  - hover/fine-pointer: OFF     → tilt + glow-cursor logic stays off
 *  - (max-width: 860px): OFF     → navbar tested in desktop layout
 */
window.matchMedia = vi.fn().mockImplementation((query) => ({
  matches: /prefers-reduced-motion: reduce/.test(query),
  media: query,
  onchange: null,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
  dispatchEvent: vi.fn(),
}))

class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback
  }
  observe(target) {
    this.callback([{ isIntersecting: true, target }], this)
  }
  unobserve() {}
  disconnect() {}
}
globalThis.IntersectionObserver = MockIntersectionObserver

Element.prototype.scrollIntoView = vi.fn()
window.scrollTo = vi.fn()
