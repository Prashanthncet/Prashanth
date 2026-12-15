# Prashanth B — Digital Portfolio

Single-page portfolio written in **TypeScript** (React 19 + Vite) and styled with **Tailwind CSS v4**; animations by Framer Motion.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | start the dev server |
| `npm run build` | type-check, build to `dist/`, generate SEO files |
| `npm run lint` | run oxlint |
| `npm run preview` | preview the production build |

## Project structure
```
src/
├─ main.tsx · App.tsx          entry + page composition
├─ styles/index.css            design tokens (dark/peach themes), utilities
├─ types/                      TypeScript data models
├─ data/                       default portfolio content
├─ context/                    PortfolioContext (state, admin auth, localStorage)
└─ components/
   ├─ layout/                  Navbar, Footer, GeoBackground
   ├─ sections/                Hero, About, Skills, Experience, Projects,
   │                           Education (+Certifications), Awards (+Volunteering), Contact
   ├─ ui/                      shared primitives (Section, Reveal, Chip, Geo, icons)
   ├─ seo/                     runtime meta tags + JSON-LD (Seo.tsx)
   ├─ admin/                   /admin CMS panel
   └─ game/                    lazy-loaded 3D mini game
scripts/                       build-time SEO (static snapshot, sitemap, robots, llms.txt)
public/                        favicon, manifest, images
```

## Admin
Open `/admin` (default passcode `admin123`; change it in the Security tab). Content is stored in the browser's localStorage.

## SEO
Copy `.env.example` to `.env` and set `VITE_SITE_URL` to your deployed URL before building. The build injects a crawlable HTML snapshot of your content, canonical/Open Graph/Twitter tags and JSON-LD, and generates `robots.txt`, `sitemap.xml` and `llms.txt`.
