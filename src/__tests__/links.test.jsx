import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from '../App.jsx'

describe('page links', () => {
  it('every # link points to an element that exists (old footer linked #ourstory/#catering/#contact)', () => {
    render(<App />)
    const anchors = [...document.querySelectorAll('a[href^="#"]')]
    expect(anchors.length).toBeGreaterThan(10)

    const broken = anchors
      .map((a) => a.getAttribute('href'))
      .filter((href) => href === '#' || !document.getElementById(href.slice(1)))

    expect(broken).toEqual([])
  })

  it('no javascript: or empty hrefs anywhere', () => {
    render(<App />)
    const bad = [...document.querySelectorAll('a')].filter((a) => {
      const href = (a.getAttribute('href') || '').trim().toLowerCase()
      return href === '' || href.startsWith('javascript:')
    })
    expect(bad).toEqual([])
  })

  it('the logo is a real link, not a clickable div (keyboard users)', () => {
    render(<App />)
    const logo = document.querySelector('a.nav__logo, a[aria-label*="Nelliy"]')
    expect(logo).toBeTruthy()
  })
})
