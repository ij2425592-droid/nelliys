import styles from './Footer.module.css'

const links = ['Our Story', 'Menu', 'Experience', 'Reserve', 'Catering', 'Contact']

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div>
          <div className={styles.logo}>Nelliy<span>'s</span></div>
          <p className={styles.tagline}>Bole Road · Kirkos · Addis Ababa, Ethiopia</p>
        </div>
        <ul className={styles.links}>
          {links.map(l => <li key={l}><a href={`#${l.toLowerCase().replace(/\s/g,'')}`}>{l}</a></li>)}
        </ul>
        <div className={styles.socials}>
          {[['📸','Instagram'],['📘','Facebook'],['🎵','TikTok']].map(([icon, label]) => (
            <button key={label} className={styles.socialBtn} aria-label={label}>
              {icon}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.bottom}>
        <span>© {year} Nelliys Ethiopian Restaurant · All rights reserved</span>
        <span>Made with ♥ in Addis Ababa</span>
      </div>
    </footer>
  )
}
