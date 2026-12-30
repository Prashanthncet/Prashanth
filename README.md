<div align="center">

<img src="docs/banner.svg" alt="Prashanth B — MERN Stack Developer, AI Engineer and Technical Trainer" width="100%" />

<img src="docs/tech-stack.svg" alt="TypeScript · React · Node.js · MongoDB · Python · Tailwind CSS · Vite" width="100%" />

<br />

![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white&style=for-the-badge)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white&style=for-the-badge)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white&style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white&style=for-the-badge)
![SEO](https://img.shields.io/badge/SEO-prerendered-22c55e?style=for-the-badge)

**A fast, responsive, single-page developer portfolio with a built-in admin CMS.**

</div>

---

## Preview

<table>
  <tr>
    <td width="50%"><img src="docs/preview-dark.webp" alt="Dark mode hero" /><br /><sub><b>Dark mode</b> — true black</sub></td>
    <td width="50%"><img src="docs/preview-light.webp" alt="Light mode hero" /><br /><sub><b>Light mode</b> — warm peach</sub></td>
  </tr>
  <tr>
    <td><img src="docs/projects-dark.webp" alt="Projects section" /><br /><sub>Interactive project showcase</sub></td>
    <td><img src="docs/skills-light.webp" alt="Skills section" /><br /><sub>Skill map with category rings</sub></td>
  </tr>
</table>

## Features

- 🎨 **Modern UI/UX** — geometric design language, scroll-reveal animations, parallax shapes, smooth transitions
- 🌗 **Dark (black) and light (peach) themes** with animated switching
- 📱 **Fully responsive** — tested from 316 px foldables to 2560 px monitors
- 🛠️ **Admin CMS at `/admin`** — edit every section live; data persists in `localStorage`
- 🔎 **Strong SEO** — prerendered HTML snapshot, Open Graph / Twitter cards, JSON-LD, canonical, sitemap, robots, `llms.txt`
- ⚡ **Lightweight** — ~160 kB gzipped main bundle; the 3D game loads only on demand
- 🎬 **Award-style motion** — intro loader, custom cursor, scroll progress, masked headline reveals, a pinned horizontal project reel and sticky stacking experience cards
- 🌗 **Theme switch** — true-black + acid-lime dark mode and a peach + vermilion light mode, with a circular reveal transition
- 🎮 **Hidden 3D mini-game** (Three.js) behind the gamepad button

## Tech stack

| Layer | Tools |
|---|---|
| Language | **TypeScript** (strict) |
| UI | React 19, Tailwind CSS v4, Framer Motion, lucide-react |
| Build | Vite 8, oxlint |
| 3D | Three.js (lazy-loaded) |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | Description |
|---|---|
| `npm run dev` | start the dev server |
| `npm run build` | type-check + production build into `dist/` |
| `npm run preview` | serve the production build locally |
| `npm run lint` | run oxlint |
| `npm run typecheck` | TypeScript check only |

## Project structure

```text
.
├─ index.html                 app shell + base SEO tags
├─ package.json · package-lock.json
├─ vercel.json                hosting config
├─ config/                    all tool configs and build-time code (kept out of the root)
│  ├─ vite.config.ts          build config
│  ├─ seo-plugin.ts           build-time SEO (sitemap, robots, llms.txt, per-section pages)
│  ├─ static-html.ts          crawlable HTML snapshot
│  ├─ tsconfig*.json          TypeScript
│  └─ .oxlintrc.json          lint rules
├─ docs/                      README assets (animated banner, screenshots)
├─ public/                    favicon, manifest, images
└─ src/
   ├─ main.tsx · App.tsx      entry + page composition
   ├─ styles/                 design tokens, themes, utilities
   ├─ types/                  TypeScript data models
   ├─ data/                   default portfolio content
   ├─ context/                portfolio state, admin auth, persistence
   ├─ lib/                    small helpers
   └─ components/
      ├─ layout/              Navbar, Footer, GeoBackground
      ├─ sections/            Hero, About, Skills, Experience, Projects,
      │                       Education, Awards, Contact …
      ├─ ui/                  shared primitives (Section, Reveal, Chip, icons)
      ├─ seo/                 runtime meta tags + JSON-LD
      ├─ admin/               /admin CMS panel
      └─ game/                lazy-loaded 3D mini-game
```

## Admin panel

Open **`/admin`** and sign in with the admin email and password (an eye icon reveals what you type).
Security measures: salted PBKDF2-SHA256 hashes only (no plain-text credentials in the code), failed-attempt lockout, 30-minute idle session timeout, sign-out on close, and `noindex` on the route.
Edit profile, theme, experience, projects, skills, education, awards and certifications; use *Backup* to export or import JSON, and *Change password* to rotate the password.

> Client-side protection suits a static site, but it is not a substitute for a server. Use a strong password, and note that edits are saved in the editor's own browser.

## SEO setup

1. Optional: the site address defaults to `https://prashanth-b.vercel.app`. For another domain, create a `.env` file with:
   ```bash
   VITE_SITE_URL=https://your-domain.com
   ```
2. Run `npm run build`.
3. Deploy `dist/` and submit `https://your-domain.com/sitemap.xml` in Google Search Console.

The build injects a crawlable HTML copy of the content, fills canonical / Open Graph URLs, and emits `robots.txt`, `sitemap.xml` and `llms.txt`. `/admin` is marked `noindex`.

## Deployment (Vercel)

No server is needed — the build is a static site.

1. Push the repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo. Vercel detects Vite; `vercel.json` already sets the build command, the `dist` output folder and the single-page fallback (so `/admin` works on refresh).
3. Under **Environment Variables** add `VITE_SITE_URL` = `https://your-domain.com` (or your `*.vercel.app` address).
4. Click **Deploy**. Later pushes to `main` redeploy automatically.

> **Note:** admin edits are saved in the visitor's own browser (`localStorage`). To publish changes for everyone, use *Backup → Export JSON*, copy the values into `src/data/defaultPortfolio.ts`, and push.

---

<div align="center">
  <sub>Built by <a href="https://github.com/Prashanthncet">Prashanth B</a> · <a href="https://www.linkedin.com/in/prashanthb05/">LinkedIn</a></sub>
</div>
