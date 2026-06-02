# 🍲 Nelliys Restaurant — Landing Website

A production-ready, fully animated restaurant landing page built with **React + Vite**.

Designed using **UI/UX Pro Max** principles:
- **Glassmorphism** — frosted glass navbar, cards, badges, reservation panel
- **Gradient mesh** — animated radial gradient background + floating ambient orbs
- **Bento grid** — asymmetric menu layout inspired by top restaurant sites
- **Scroll-reveal animations** — Intersection Observer (transform + opacity, ease-out 700ms)
- **Micro-interactions** — hover lifts, gold underlines, pulse dot, floating image card
- **Typography** — Cormorant Garamond (display) + DM Sans (body)
- **Fully responsive** — mobile-first breakpoints

---

## 🚀 Quick Start (VS Code)

### 1. Install dependencies
```bash
npm install
```

### 2. Run dev server
```bash
npm run dev
```
Opens at **http://localhost:5173**

### 3. Build for production
```bash
npm run build
```

---

## ☁️ Deploy to Vercel (free)

### Option A — Vercel CLI
```bash
npm install -g vercel
vercel
```
Follow the prompts → get a live URL instantly.

### Option B — GitHub + Vercel Dashboard
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Framework: **Vite** · Build: `npm run build` · Output: `dist`
4. Click Deploy → done ✓

---

## 📁 Project Structure

```
nelliys/
├── index.html                  # HTML entry point
├── vite.config.js              # Vite config
├── package.json
└── src/
    ├── main.jsx                # React root
    ├── App.jsx                 # Layout assembler
    ├── styles/
    │   └── global.css          # Design tokens, base styles, animations
    ├── hooks/
    │   └── useReveal.js        # Intersection Observer scroll-reveal hook
    └── components/
        ├── Navbar.jsx / .module.css
        ├── Hero.jsx   / .module.css
        ├── About.jsx  / .module.css
        ├── Menu.jsx   / .module.css
        ├── Experience.jsx / .module.css
        ├── Reviews.jsx    / .module.css
        ├── Reservation.jsx / .module.css
        └── Footer.jsx / .module.css
```

---

## 🎨 Design Tokens (global.css)

| Token | Value |
|---|---|
| `--c-terracotta` | `#C8401A` |
| `--c-mahogany` | `#8B2E0A` |
| `--c-saffron` | `#F5C218` |
| `--c-espresso` | `#1A0C08` (bg) |
| `--c-cream` | `#FDF4EC` |
| `--glass` | `rgba(255,255,255,0.07)` |
| `--ff-display` | Cormorant Garamond |
| `--ff-body` | DM Sans |

---

Built with ❤️ in Addis Ababa
