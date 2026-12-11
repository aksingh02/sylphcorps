# SYLPHCORPS TECHNOLOGIES — sylphcorps.com

Marketing site for SYLPHCORPS TECHNOLOGIES. *Innovation in Motion.*

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
Three.js / React Three Fiber / drei / postprocessing · GSAP + ScrollTrigger · Lenis · Framer Motion · Lucide.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Contact form

`POST /api/contact` validates and sanitises input, rate-limits per IP, and rejects bots via a
honeypot field and a minimum fill time. It then hands the enquiry to the SylphCorps backend
(`POST {API_BASE_URL}/v1/contact`, the same endpoint the portfolio uses), which emails the inbox
and sends the visitor an automatic reply. See `src/lib/backend.ts`.

`POST /api/contact/tech` does the same for the SYLPHCORPS TECHNOLOGIES site. That site is a
static export on GitHub Pages with no server of its own, so its form posts here; only the
`https://tech.sylphcorps.com` origin is allowed (plus localhost in development). Its project types
and budgets in `src/lib/tech-contact.ts` must match that repo's form.

Settings are server-only and are read from the shared file `<home>/frontend-config/shared.env`
(loaded by `load-shared-env.mjs`), or from the process environment:

| Variable | Example |
| --- | --- |
| `NEWS_API_KEY` | backend API key (server-only, never `NEXT_PUBLIC_`) |
| `API_BASE_URL` | optional, defaults to `https://api.sylphcorpsmedia.com/api` |

Until `NEWS_API_KEY` is set, the API answers `503 not_configured` and the form tells visitors their
message was **not** sent and offers a pre-filled email instead. It never fakes success.

The in-memory rate limiter is per server instance; on serverless hosting, swap it for a shared
store (e.g. Upstash Redis) if abuse becomes a problem.

## Where things live

| Path | What |
| --- | --- |
| `src/lib/site.ts` | All copy and data: services, process, tech, concept projects, contact options |
| `src/components/sections/*` | The 10 home-page sections |
| `src/components/three/*` | WebGL scenes (`HeroScene`, `OrbScene`), lazy loader `Scene3D`, CSS fallback `StaticOrb` |
| `src/components/visuals/*` | HTML/CSS interface mockups for service cards and concept work |
| `src/components/motion/*` | Lenis smooth scroll, text reveals, magnetic buttons, custom cursor |
| `src/app/services/[slug]` | Statically generated service landing pages |
| `src/app/{sitemap,robots,manifest,opengraph-image}.ts(x)` | SEO metadata routes |

## Theme, type and motion

- **Colours:** light mode is Bone porcelain (`#F3EFE7`) with Nero graphite (`#1C1C1E`) ink; dark mode
  swaps them. Every colour comes from CSS variables in `src/app/globals.css` (`:root` / `.dark`).
  The visitor's system setting is used until they pick a theme with the toggle (saved in `localStorage`).
- **Type:** same pairing as sylphcorpsmedia.com — Georgia serif for headings, the system sans-serif for body.
- **3D:** `src/components/three/palette.ts` holds the porcelain/graphite (light) and graphite/bone glow (dark) scene palettes.
- **Scroll effects** (`src/components/motion/ScrollFx.tsx`): `Parallax`, `ZoomCard3D` (3D card zoom),
  `MaskReveal` (cinematic window reveal), `StaggerIn`; plus the scroll-driven `Marquee` section.

## Performance and accessibility

- 3D code is split into separate chunks (`next/dynamic`, `ssr: false`) and only mounts when
  WebGL is available and the scene is near the viewport; off-screen scenes stop rendering.
- Phones, tablets and low-power devices get a lighter hero (no transmission glass, no bloom,
  fewer particles) and static CSS art for the secondary scenes.
- `prefers-reduced-motion` disables Lenis, the cursor, tilt, magnetic pull and scroll animations,
  and renders 3D scenes as a still frame.

## Content rules

No invented clients, testimonials, metrics, awards or history. Portfolio items are explicitly
labelled **Concept project**. Replace them in `src/lib/site.ts` as real case studies become available.
Add social links to the footer only for accounts that exist. Have the Privacy Policy and Terms
reviewed before launch.
