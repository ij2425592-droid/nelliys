/**
 * Single source of truth for navigation, contact details and stats.
 * Every footer/nav link must point at a section id that exists in App.jsx.
 */

export const NAV_LINKS = [
  { label: 'Our Story', href: '#about' },
  { label: 'Menu', href: '#menu' },
  { label: 'Experience', href: '#experience' },
  { label: 'Guest Book', href: '#reviews' },
  { label: 'Plan a Visit', href: '#visit' },
  { label: 'Reserve', href: '#reserve' },
]

export const FOOTER_LINKS = [{ label: 'Home', href: '#home' }, ...NAV_LINKS]

/**
 * Add real profiles here and they appear in the footer.
 * Left empty on purpose — dead social buttons were a review finding.
 * e.g. { label: 'Instagram', href: 'https://www.instagram.com/…' }
 */
export const SOCIALS = []

export const CONTACT = {
  // TODO (README): replace with the real phone number before launch.
  phoneDisplay: '+251 11 234 5678',
  phoneHref: 'tel:+251112345678',
  // Same placeholder number as phoneHref above — update both together.
  whatsappHref:
    'https://wa.me/251112345678?text=Hello%20Nelliy%27s%2C%20I%27d%20like%20to%20book%20a%20table.',
  directionsHref:
    'https://www.google.com/maps/search/?api=1&query=Bole+Road%2C+Kirkos%2C+Addis+Ababa',
  addressLines: ['Bole Road, Kirkos', 'Addis Ababa, Ethiopia'],
  hours: { lunch: '12:00 – 15:00', dinner: '18:00 – 22:30' },
}

const EST_YEAR = 2012
export const YEARS_OPEN = new Date().getFullYear() - EST_YEAR

export const STATS = [
  { value: YEARS_OPEN, suffix: '+', label: 'Years of hospitality' },
  { value: 40, suffix: '+', label: 'Signature dishes' },
  // TODO (README): replace with a verified rating before launch.
  { value: 4.9, decimals: 1, suffix: '★', label: 'Guest rating' },
]

export const MARQUEE_ITEMS = [
  'Fresh injera every morning',
  'Berbere ground in house',
  'Three-day fermentation',
  'Coffee ceremony nightly',
  'Mesob tables for sharing',
  'Bole Road, Kirkos',
]
