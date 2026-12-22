# dennis-porto

**Live at [dennistang.dev](https://dennistang.dev)**

Personal portfolio for **Dennis Tang**, a software engineer working at the
intersection of product code and the systems that keep it reliable. Built
as a Next.js 16 App Router app with a lightweight MongoDB-backed contact
form.

## Highlights

- **Static-first, dynamic where it matters.** Home, Journey, Projects, and
  each project case study prerender at build time; only the contact API
  and admin dashboard run server-side.
- **Calm literary studio.** Warm putty canvas, espresso ink and a
  botanical sage accent, with Newsreader headlines, DM Sans body copy and
  IBM Plex Mono metadata, all self-hosted through `next/font`. An editorial
  layout of numbered, ruled-off sections with hairline lists and no boxed
  cards. Motion is slow and gallery-paced: project rows open in place, the
  technology readout crossfades, messages fade in, and all of it honours
  the operating system's reduced-motion setting. Every colour and the
  motion curve resolve from tokens in `globals.css`.
- **Technology index.** A sticky column with a readout beside a ledger of
  technologies; selecting one crossfades in a one-line description.
- **MongoDB-backed contact form.** Writes go through a typed,
  Zod-validated Next.js route handler, with a honeypot for bots and inline
  validation that mirrors the server's rules. Only a confirmed write shows
  as sent; failures say so and keep the visitor's text.
- **Hand-rolled admin auth.** Messages are reviewed at `/admin`, behind an
  HMAC-signed session cookie, with no auth library.
- **Self-maintaining database.** A daily Vercel Cron job pings MongoDB
  through a token-protected route, so the free Atlas cluster never sits
  idle long enough to be paused.
- **Sticky, route-aware top bar.** One `SiteNav` renders the full nav on
  the homepage and a "Back home" / "Back to projects" link everywhere
  else, pinned to the top with a translucent backdrop.
- **Typed, componentized UI.** A small shadcn/ui-style primitive set
  (Button, Badge) on top of Tailwind 4 and a single set of CSS tokens.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React Server Components, Turbopack) |
| Runtime | React 19, Node 20 (pinned via Volta) |
| Language | TypeScript 5.9 |
| Styling | Tailwind 4, CSS variables |
| Fonts | Newsreader (display), DM Sans (body), IBM Plex Mono (metadata) |
| Data | MongoDB Atlas via Mongoose, validated with Zod |
| Analytics | Vercel Web Analytics (cookieless) |
| Hosting | Vercel, with Vercel Cron |
| UI | shadcn/ui-style primitives, hand-rolled SVG icons |
| Testing | Playwright, run by GitHub Actions on every pull request |
| Tooling | pnpm, ESLint 9 (flat config), Volta |

## Project layout

```
app/
  page.tsx                    Home: hero, technologies, projects, contact form
  journey/page.tsx            Long-form bio, experience, education
  projects/page.tsx           Project index
  projects/[slug]/page.tsx    Per-project case study (statically generated)
  experiments/particles/      Standalone particle field demo
  admin/                      HMAC-session-protected message dashboard
  api/contact/route.ts        POST handler backing the contact form
  api/keep_alive/route.ts     Daily database ping, called by Vercel Cron
  about/page.tsx              Permanent redirect to /journey
  contact/page.tsx            Permanent redirect to /#contact
  template.tsx                Per-navigation scroll-to-top + fade-in
  layout.tsx                  Root layout, sticky nav slot, text-link footer
  icon.svg                    Favicon, palette-matched
  globals.css                 Palette, font and motion tokens, .studio-* classes
components/
  site_nav.tsx                Sticky top bar; section links on /, back link elsewhere
  tech_index.tsx              Homepage technology ledger + crossfading readout
  project_accordion.tsx       Homepage project rows that expand in place
  la_clock.tsx                Los Angeles time for the hero's metadata strip
  AnimatedArrow.tsx           Shared SVG arrow (hover + click animations)
  AnimatedArrowLink.tsx       Link wrapping AnimatedArrow
  ContactForm.tsx             Client form posting to /api/contact
  Avatar.tsx                  Image with filesystem-probe + initials fallback
  Socials.tsx                 Shared social link constants
  experiments/                Experiment-specific components
  ui/                         Local shadcn-style primitives
data/
  projects.ts                 Typed project entries
  skills.ts                   Home-page Technologies groups + per-tech blurbs
lib/
  mongodb.ts                  Cached Mongoose connection
  admin_auth.ts               HMAC-signed session cookie helpers
  project_assets.ts           Server-side probe for per-project image files
  models/ContactMessage.ts    Mongoose schema for contact messages
  utils.ts                    cn() helper (clsx + tailwind-merge)
public/
  projects/<slug>/            Case study images, picked up automatically
  .well-known/security.txt    Security contact (renew its Expires date yearly)
tests/                        Playwright: pages, homepage, contact form, access
.github/workflows/            Lint, type and browser checks on pull requests
vercel.json                   Cron schedule for the keep-alive route
```

## Running it locally

```bash
pnpm install
pnpm dev    # http://localhost:3000
```

The public site runs without any external services. To use the contact
form or the admin dashboard, copy `.env.example` to `.env` and fill in:

| Variable | Needed for |
| --- | --- |
| `MONGODB_URI` | Storing contact messages. Without it the form is read-only. |
| `ADMIN_PASSWORD` | Signing in at `/admin` |
| `ADMIN_SESSION_SECRET` | Signing the admin session cookie (32+ random characters) |
| `CRON_SECRET` | Authorizing the keep-alive route. Only needed in production. |

Before opening a pull request:

```bash
pnpm lint
pnpm typecheck
pnpm test
```

`pnpm test` needs Google Chrome installed. It builds and starts its own copy
of the site against a database address that does not exist, so it can never
touch real messages. GitHub Actions runs the same three commands on every
pull request.

## Implementation notes

For design rationale, animation systems, and other non-obvious decisions,
see [DESIGN_NOTES.md](./DESIGN_NOTES.md).

## License

MIT, see [LICENSE](LICENSE).
