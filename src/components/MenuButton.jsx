import { forwardRef } from 'react'

/**
 * The fixed MENU pill. It lives OUTSIDE the page sheet (App.jsx) so it
 * stays perfectly straight while the home page tilts away underneath
 * it — the same trick as the reference screenshot's CLOSE pill. It
 * flips to "Close" while the overlay is open.
 */
const MenuButton = forwardRef(function MenuButton({ open, onToggle }, ref) {
  return (
    <button
      ref={ref}
      id="menu-button"
      type="button"
      className={`menu-btn${open ? ' is-open' : ''}`}
      aria-expanded={open}
      aria-controls="menu-overlay"
      aria-haspopup="dialog"
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={onToggle}
    >
      <span className="menu-btn__icon" aria-hidden="true">
        <span />
        <span />
      </span>
      {open ? 'Close' : 'Menu'}
    </button>
  )
})

export default MenuButton
