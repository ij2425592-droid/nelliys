import { useRef, useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import MenuButton from '../components/MenuButton.jsx'
import MenuOverlay from '../components/MenuOverlay.jsx'

/** Mirrors how App.jsx wires the fixed pill + overlay together. */
function Harness() {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  return (
    <>
      <MenuOverlay
        open={open}
        onClose={() => setOpen(false)}
        onNavigate={() => setOpen(false)}
        triggerRef={triggerRef}
      />
      <MenuButton ref={triggerRef} open={open} onToggle={() => setOpen((o) => !o)} />
    </>
  )
}

describe('full-screen menu overlay', () => {
  it('MENU pill opens the overlay; Escape and link clicks close it', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const trigger = screen.getByRole('button', { name: /open menu/i })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveClass('is-open')
    // Numbered destinations from FOOTER_LINKS are all present.
    for (const label of ['Home', 'Our Story', 'Menu', 'Experience', 'Guest Book', 'Reserve']) {
      expect(within(dialog).getByRole('link', { name: new RegExp(label, 'i') })).toBeInTheDocument()
    }

    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(dialog).not.toHaveClass('is-open')

    await user.click(trigger)
    await user.click(within(dialog).getByRole('link', { name: /menu/i }))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})
