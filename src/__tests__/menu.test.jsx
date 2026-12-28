import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import Menu from '../components/Menu.jsx'

describe('Menu filters', () => {
  it('shows all dishes first, then filters by category', async () => {
    const user = userEvent.setup()
    render(<Menu />)

    expect(screen.getAllByRole('article')).toHaveLength(7)

    await user.click(screen.getByRole('button', { name: 'Vegan & Fasting' }))
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.getByRole('heading', { name: /beyaynetu/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /shiro/i })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /doro wat/i })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'All' }))
    expect(screen.getAllByRole('article')).toHaveLength(7)
  })

  it('renders the Signature Collection rows with tagline, price and stage link', () => {
    render(<Menu />)

    expect(
      screen.getByRole('heading', { name: /signature collection/i }),
    ).toBeInTheDocument()
    // Stage pill links to the first dish's collection row.
    expect(screen.getByRole('link', { name: /explore dish/i })).toHaveAttribute(
      'href',
      '#dish-doro-wat',
    )
    expect(screen.getByText('Bold, rich, unforgettable.')).toBeInTheDocument()
    expect(screen.getByText('ETB 480')).toBeInTheDocument()
    expect(screen.getByText('ETB 120')).toBeInTheDocument()
  })

  it('marks the active filter with aria-pressed', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    const all = screen.getByRole('button', { name: 'All' })
    const vegan = screen.getByRole('button', { name: 'Vegan & Fasting' })
    expect(all).toHaveAttribute('aria-pressed', 'true')
    await user.click(vegan)
    expect(vegan).toHaveAttribute('aria-pressed', 'true')
    expect(all).toHaveAttribute('aria-pressed', 'false')
  })
})
