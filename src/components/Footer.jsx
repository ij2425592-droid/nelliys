import { FOOTER_LINKS, SOCIALS, CONTACT } from '../content/site.js'

/**
 * Footer — every link points at a section id that exists (review fix),
 * social buttons only render when real URLs are configured, and the
 * phone number is a tappable tel: link.
 */
export default function Footer({ onReplay }) {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand">
          <a className="footer__logo" href="#home">
            Nelliy<span>&apos;s</span>
          </a>
          <p className="footer__tag">{CONTACT.addressLines.join(' · ')}</p>
          <p className="footer__hours">
            Lunch {CONTACT.hours.lunch} · Dinner {CONTACT.hours.dinner}
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="footer__links">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__contact">
          <a className="footer__phone" href={CONTACT.phoneHref}>
            {CONTACT.phoneDisplay}
          </a>
          {SOCIALS.length > 0 && (
            <ul className="footer__socials">
              {SOCIALS.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="footer__bottom">
        <span>© {year} Nelliy&apos;s Ethiopian Restaurant · All rights reserved</span>
        {onReplay && (
          <button type="button" className="footer__replay" onClick={onReplay}>
            Replay the entrance
          </button>
        )}
        <span>Made with ♥ in Addis Ababa</span>
      </div>
    </footer>
  )
}
