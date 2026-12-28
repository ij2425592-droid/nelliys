# Nelliy's — Ethiopian Restaurant Website

A single-page site for Nelliy's (Bole Road, Kirkos, Addis Ababa): dark, immersive,
"3D" presentation with real food photography, and a reservation form that actually
sends bookings somewhere.

Stack: **React 18 + Vite 6**, plain CSS design tokens, Vitest + Testing Library,
ESLint (jsx-a11y), and a Vercel serverless function for reservations.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173 — reservation API included
npm test           # vitest (form validation, submit flow, link integrity)
npm run lint       # eslint + jsx-a11y
npm run build      # production build (0 npm-audit vulnerabilities)
npm run preview    # serves dist/ with the same API as dev
```

Requires Node ≥ 18.18.

---

## Receiving reservations (important)

The form POSTs to `/api/reservation`, which:

1. validates the payload **on the server** with the same rules as the browser
   (`src/lib/validation.js`),
2. rate-limits per IP, ignores honeypot (bot) submissions,
3. forwards the booking to **`RESERVATION_WEBHOOK_URL`** if you set one,
4. otherwise logs it to the Vercel function logs.

To actually receive bookings, set an environment variable on Vercel
(Project → Settings → Environment Variables):

| Key | Example |
| --- | --- |
| `RESERVATION_WEBHOOK_URL` | Formspree / Make / Zapier / n8n / a Telegram-bot bridge URL |

The success message is honest on purpose: guests see **"Request received"** with a
reference number and are told you will call to confirm — never "Confirmed" before
a human (or your booking system) has confirmed.

---

## Hospitality features (Plan Your Visit)

Researched against top restaurant-site patterns (open-now status,
tap-to-call/directions, private-dining enquiries, menu search, FAQ):

- **Live open status** (`src/lib/openStatus.js`) — "Open now · Dinner until
  22:30" computed in Africa/Addis_Ababa from the lunch/dinner windows.
  Keep the windows in sync in three places: `src/content/site.js`
  (`CONTACT.hours`), `src/lib/openStatus.js` (`SERVICE_WINDOWS`), and the
  JSON-LD in `index.html`.
- **One-tap actions** — Call (`tel:`), WhatsApp (`wa.me` deep link) and
  Google Maps directions, all configured in `src/content/site.js` →
  `CONTACT` (`phoneHref`, `whatsappHref`, `directionsHref`).
- **Private dining & celebrations form** (`src/components/PrivateDining.jsx`)
  — posts to **`/api/inquiry`** (same shared validation, honeypot,
  rate-limit and `RESERVATION_WEBHOOK_URL` forwarding as reservations;
  records are tagged `type: 'private-event'` with an `EVT-…` reference).
- **Menu search** — text search composes with the category filters, with a
  live result count, clear button and empty state. No allergen labels are
  shown (the kitchen must sign off on those); guests are invited to mention
  allergies in their booking notes instead.
- **FAQ accordion** — native `<details>` (keyboard/screen-reader friendly),
  answers limited to facts already stated on the site.
- **Cinematic journey** (`src/components/CinematicJourney.jsx`) — a
  scroll-driven 3D walk-in at the top of the page (400vh sticky viewport,
  real Three.js scene): the camera dollies along a Catmull-Rom path from
  the street, through the entrance doors — which swing open as the
  camera goes straight through — between dining-room tables to the
  hero table, then settles as the dark Tonight's Menu page rises over
  the table. The generated facade/interior artwork
  (`public/images/gen-exterior.jpg`, `gen-interior.jpg`) textures the
  walls; furniture, pendants and doors are geometry. Damped
  easing reverses on scroll-up. At the table the 3D dish keyboard
  (`HeroKeyboard3D` — every keycap is a signature dish) settles onto
  the table beside Tonight's Menu; the Hero section after the journey
  is a centred headline block. The footer has "Replay the entrance"
  (scrolls to top). Reduced-motion / no-WebGL visitors get a static
  exterior + menu panel and dish-keyboard fallback instead. Overlay
  timing lives in the pure
  exported `journeyFrame(p)` for testing.

## Pre-launch checklist (sample content to replace)

- [ ] **Phone number** — `+251 11 234 5678` is a placeholder. Update
      `src/content/site.js` → `CONTACT.phoneHref` / `phoneDisplay` /
      `whatsappHref` (also `index.html` noscript + JSON-LD).
- [ ] **Guest rating "4.9★"** — `src/content/site.js` → `STATS` (remove or
      replace with a verified Google rating).
- [ ] **Reviews** — `src/content/reviews.js` contains *sample* guest-book quotes.
      Replace with real quotes; never attribute invented quotes to Google/TripAdvisor.
- [x] **Dining-room photo** — `public/images/dining-room.jpg` is now a real
      interior photo (used in the About/story section; the cinematic
      journey uses the generated `gen-exterior.jpg` / `gen-interior.jpg`
      artwork instead).
- [ ] **Social links** — `src/content/site.js` → `SOCIALS` is empty on purpose
      (dead social buttons were a review finding). Add `{ label, href }` entries
      to show them.
- [ ] **Webhook** — set `RESERVATION_WEBHOOK_URL` (see above).
- [ ] **Menu & prices** — `src/content/menu.js` (photos in `public/images/`).

---

## Where to edit what

| Content | File |
| --- | --- |
| Nav / footer links, contact, hours, stats | `src/content/site.js` |
| Dishes, prices, categories, photos | `src/content/menu.js` |
| Guest-book quotes | `src/content/reviews.js` |
| Story, features | `src/components/About.jsx` |
| Evening steps | `src/components/Experience.jsx` |
| Validation rules (shared client + server) | `src/lib/validation.js` |
| Reservation endpoint | `api/reservation.js` |
| Design tokens (colours, fonts, radius) | `src/styles/tokens.css` |
| Section layouts | `src/styles/sections.css` |

Section ids (used by every `#` link): `home`, `about`, `menu`, `experience`,
`reviews`, `visit`, `reserve`.

---

## Deploying (Vercel)

- Import the repo; framework preset **Vite**, build `vite build`, output `dist`.
- `vercel.json` rewrites unknown paths to `index.html` (SPA fallback);
  `/api/*` still runs as serverless functions.
- Optional env var: `RESERVATION_WEBHOOK_URL`.

---

## What the first review of this site flagged — and where it is fixed

1. **Form faked success** (no network request) → real POST + honest copy:
   `src/components/Reservation.jsx`, `api/reservation.js`.
2. **Dead domain `nelliys.com`** → email removed from the UI; phone is a `tel:` link.
3. **Loose validation** (2020 dates, space-only names) → `src/lib/validation.js`,
   shared with the server; `min` date = today in Africa/Nairobi.
4. **Footer linked `#ourstory`/`#catering`/`#contact` (no such ids), dead socials**
   → links generated from `src/content/site.js`, socials hidden until real URLs exist.
5. **Stats card overlapped the hero button at 900–1080 px** → stats moved to their
   own band; hero layout has no absolute overlap.
6. **Mobile menu covered the logo; hidden links focusable; burger had no state**
   → drawer uses `visibility` + `inert`, `aria-expanded`, Escape/backdrop close,
   focus returns to the burger.
7. **Horizontal overflow on phones** → reveals only translate on Y,
   `overflow-x: hidden` safety net.
8. **No labels / contrast failures / no `<main>` / outline removed**
   → every field has a `label[for]`, muted text ≥ 4.5:1, `<main id="main">` +
   skip link, visible focus rings, `color-scheme: dark` for native pickers.
9. **Reveal animations snapped (CSS overridden) and ran with reduced motion**
   → reveals use one dedicated transition on wrappers; `prefers-reduced-motion`
   disables marquee, ring, tilt, cursor and count-ups.
10. **No tests / lint / CI** → `npm test` (4 suites), `npm run lint`,
    `engines` field. CI can be added via GitHub Actions when you want it.
11. **Vite 5 audit findings (1 critical)** → `vite@6.4.6`; `npm audit` clean.
12. **404 favicon, robots, no OG/JSON-LD, blank page without JS**
    → `public/favicon.svg`, `public/robots.txt`, Open Graph tags,
    `Restaurant` structured data, styled `<noscript>` fallback.

### New design features (inspired by MarceloDesignX1's 3D shots and fuzzpro.framer.website)

- Percentage **preloader** (once per session, skipped for reduced motion)
- Desktop **glow cursor** that grows over interactive elements
- **3D dish keyboard on the hero table** (`HeroKeyboard3D`): eight keycaps are the signature dishes (real photos + name/price composited per cap), inclined 60deg at 1.3x; hover/tap presses a key (1.2x pop + ember glow) and the caption pill names the dish. It sits on the table at the end of the cinematic journey, and its scroll choreography now keys off the journey section.
- **Rotating WebGL platter** (`src/components/HeroPlate3D.jsx`): the hero food
  photo is textured onto a 3D brass-rimmed plate (Three.js, lazy-loaded chunk)
  that slowly spins, can be **dragged to spin** with inertia, reacts to mouse
  parallax, and choreographs on scroll (drifts, pitches face-on and spins
  faster as the hero exits — per-section pose + damped-lerp technique studied
  from [Txemalon/3d-portfolio](https://github.com/Txemalon/3d-portfolio)).
  Reduced-motion/no-WebGL visitors get the plain photo; the canvas pauses
  off-screen. Full technique notes live in the workspace skill
  `skills/immersive-3d-scroll-sites/`.
- Infinite **marquee** ticker
- **Scroll-driven 3D ring** of dish photos ("scroll to turn the table")
- Numbered experience cards, **count-up stats** band, oversized quote guest book
- Real food photography for every dish (generated for this build — replace with
  your own photos any time in `public/images/`).

## Tests

```bash
npm test
```

- `validation.test.js` — server/client rules (past dates, space names, slots…)
- `reservation.test.jsx` — no fake success, honest reference, network-failure fallback, full reset
- `links.test.jsx` — every `#` link resolves; no dead hrefs; logo is a real link
- `menu.test.jsx` — category filtering + `aria-pressed`
