<p align="center">
  <img src="docs/media/hero.png" alt="Study with Scope. Three illustrated links lead to Scope for Canvas, Lectra Notes, and Polya." width="100%">
</p>

<p align="center">
  <b>The public website and integration backend for Scope, served at canvascope.org.</b><br>
  It hosts the pages for Scope for Canvas, Lectra Notes, Polya, and Lectra for Mac, plus the endpoints that sign people in and link Lectra to a Scope account.
</p>

<p align="center">
  <img alt="Next.js 16.4" src="https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19.3" src="https://img.shields.io/badge/React-19.3-149ECA?logo=react&logoColor=white">
  <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Supabase Auth and Postgres" src="https://img.shields.io/badge/Supabase-Auth_%2B_Postgres-3FCF8E?logo=supabase&logoColor=white">
  <img alt="Hosted on Vercel" src="https://img.shields.io/badge/hosted_on-Vercel-000000?logo=vercel&logoColor=white">
  <img alt="Status: live at canvascope.org" src="https://img.shields.io/badge/status-live_at_canvascope.org-2EA44F">
</p>

<p align="center">
  <a href="#see-it-work">Search</a> ·
  <a href="#the-pages">Pages</a> ·
  <a href="#design-decisions">Design decisions</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="#docs">Docs</a>
</p>

> [!IMPORTANT]
> Two hard constraints on public copy. Nothing may claim an instructor product, gradebook, roster sync, or LMS replacement, because none of it is built. Nothing may offer a paid tier, because there isn't one. Students use the workspace free.

## What this site has to say

Students can use Scope for Canvas to find coursework, Lectra Notes to read and annotate it on iPad, and Polya to study with a tutor. The homepage links directly to each product and its installation page or web app, with a quiet line for Perch and Scope Mesh below. Company direction lives in `../internal-docs/ROADMAP.md`.

> [!NOTE]
> **Naming.** Page copy and metadata are renamed to Scope. The remaining "Canvascope" strings in `src/app/layout.tsx` and in the `src/app/products/extension/page.tsx` keywords are **intentional** SEO keyword retention, so the former name still resolves. Leave them. The domain is still `canvascope.org`; changing it is a sequenced decision, not a find-and-replace.

## See it work

<p align="center">
  <img src="docs/media/search.png" alt="Search Scope with the Sites filter selected, listing documentation, Polya, Mesh, Perch, MedMatch, the demo LMS, and the MCP connector." width="880">
</p>

Open **Search Scope** with ⌘K or Ctrl+K. Search across pages, sites, downloads, documentation, and news. Try `mesh`, `old assignment`, or `download mac`. The catalog loads when the dialog first opens and queries stay in the browser.

The [extension page](src/app/products/extension/page.tsx) also has a separate [course search demo](src/components/command-palette-demo.tsx) with sample files and answers.

## The pages

<table>
  <tr>
    <td width="50%"><img src="docs/media/extension.png" alt="Scope for Canvas with the Command and K keys and a sample course search."></td>
    <td width="50%"><img src="docs/media/lectra.png" alt="Lectra Notes with a blue spiral notebook and a gallery of iPad screenshots."></td>
  </tr>
  <tr>
    <td valign="top"><b>1. Scope for Canvas</b> (<code>/products/extension</code>). The Chrome extension: search every Canvas and Brightspace course with ⌘K, one agenda for due dates, and Ask Scope for questions about the course.</td>
    <td valign="top"><b>2. Lectra Notes</b> (<code>/products/lectra</code>). The iPad app for Apple Pencil markup, lecture recording, and Python notebooks. <code>/products/lectra/notebooks</code> and <code>/products/lectra/code</code> go deeper.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/polya.png" alt="Polya showing a geometry problem and the Guided study mode."></td>
    <td width="50%"><img src="docs/media/mac.png" alt="Lectra for Mac with a laptop and iPad, a download button, and setup steps."></td>
  </tr>
  <tr>
    <td valign="top"><b>3. Polya</b> (<code>/products/polya</code>). The course-aware tutor. Polya runs at askpolya.com, so every "Open Polya" button leaves this site for Polya's own sign-in.</td>
    <td valign="top"><b>4. Lectra for Mac</b> (<code>/mac</code>). The free Mac app that absorbed Lectra Receiver. <code>/receiver</code> renders the same page for links in shipped Receiver builds.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/agent-workspace.png" alt="Agent Workspace with a small robot and three sample coding sessions."></td>
    <td width="50%"><img src="docs/media/newsroom.png" alt="The Scope newsroom with topic filters and a list of dated posts."></td>
  </tr>
  <tr>
    <td valign="top"><b>5. Agent Workspace</b> (<code>/products/agent-workspace</code>). A Mac app in development. Visitors join a waitlist through a form that posts to <code>/api/waitlist</code>.</td>
    <td valign="top"><b>6. Newsroom</b> (<code>/newsroom</code>). Releases, engineering notes, and announcements from the registry in <code>src/lib/newsroom.ts</code>, also published as RSS at <code>/feed.xml</code>.</td>
  </tr>
</table>

<sub>Screenshots from a local production build at 1440 × 900.</sub>

The site also has comparison pages (`/compare`, eight articles), how-to guides (`/guides`, three articles), a page for connecting Scope to AI assistants (`/mcp`), and `/direction`, `/research`, `/press`, `/about`, `/support`, `/privacy`, and `/terms`.

<p align="center"><img src="docs/media/mobile.png" alt="The three student apps and site search on a 390-pixel phone screen." width="390"></p>

## Design decisions

- **One design system for every public page.** White pages, warm ink, Scope red used sparingly, and Schibsted Grotesk throughout. Every page renders inside `PageShell`. [`docs/DESIGN.md`](docs/DESIGN.md) has the tokens and building blocks.
- **Each app has its own object.** The illustrations in `src/components/desk/` also appear on the product pages alongside real screenshots and interactive examples. Motion respects `prefers-reduced-motion`.
- **One definition per product.** `src/lib/site.ts` holds a one-sentence definition of each app. It's meant to appear word for word on the site, in `llms.txt`, in both store listings, and in every directory, so every surface agrees on what each product is.
- **Public pages never wait on Supabase.** `src/proxy.ts` checks a session only for `/login`, `/app/admin`, and OAuth returns that carry `?code=`. Product pages stay up when auth is down.
- **The user count is checked by hand.** `src/lib/usage.ts` commits the two counts and the date they were verified. A broken scrape can't make a page show zero.
- **Old links never 404.** `next.config.ts` redirects every retired path (`/product/*`, `/mission`, `/blog`, `/account`) because the Chrome Web Store listing, older posts, and shipped apps still link to them.
- **Mac downloads follow the update feed.** `/downloads/Lectra.dmg` is a temporary redirect to the newest build named in the Sparkle appcast. The build fails if no feed has a release, so the download button can't point at a missing file.
- **Comparisons name where the other app wins.** Each page in `/compare` is dated and sourced, and says what the competing app does better.

## Architecture

```mermaid
flowchart LR
  visitor(["Visitor"]) --> pages
  subgraph web["Next.js 16 on Vercel"]
    pages["Public pages<br>src/app/*"]
    proxy["src/proxy.ts<br>session check for /login and /app/admin"]
    api["API routes<br>src/app/api/*"]
    feed["Sparkle feeds<br>public/updates/"]
  end
  pages -- "/downloads/Lectra.dmg (307)" --> r2[("Cloudflare R2<br>versioned DMGs")]
  macapp(["Installed Mac apps"]) -- "update checks" --> feed
  ipad(["Lectra Notes"]) -- "link account, push reminders" --> api
  api <--> google["Google OAuth"]
  api <--> supabase[("Supabase<br>Auth + Postgres")]
  proxy <--> supabase
  google -- "Cross-Account Protection events" --> api
```

| Path | What it holds |
|---|---|
| [`src/app/`](src/app/) | Every page and API route (App Router), plus `feed.xml`, `llms.txt`, the sitemap, and Open Graph images |
| [`src/lib/site.ts`](src/lib/site.ts) | Product names, definitions, store and download URLs, and the support email. Pages read from here. |
| [`src/lib/compare.ts`](src/lib/compare.ts), [`guides.ts`](src/lib/guides.ts), [`newsroom.ts`](src/lib/newsroom.ts) | Registries that feed the hubs, sitemap, `llms.txt`, and each page's metadata |
| [`src/lib/seo.ts`](src/lib/seo.ts), [`structured-data.ts`](src/lib/structured-data.ts) | Per-page metadata and JSON-LD |
| [`src/components/site/`](src/components/site/) | `PageShell`, header, footer, and content primitives |
| [`src/components/desk/`](src/components/desk/) | Shared layouts, product illustrations, and controls |
| [`src/lib/search/`](src/lib/search/) | Local search index, public links, and ranking |
| [`next.config.ts`](next.config.ts) | Every legacy redirect (`/product/*`, `/mission`, `/blog`, `/apply`, `/app/authorize`) and the Lectra for Mac `/downloads/*` redirects derived from the appcast |
| [`public/updates/`](public/updates/) | The Sparkle feed that installed Mac copies poll |
| [`scripts/publish-receiver-release.sh`](scripts/publish-receiver-release.sh) | Publishes a Lectra for Mac release: uploads the DMG to R2 and copies the signed appcast here |
| [`supabase/migrations/`](supabase/migrations/) | Tables this site writes to, including `student_tasks` (reminders) and `agent_workspace_waitlist` |

### API routes

| Route | What it does |
|---|---|
| `/api/auth/google/start`, `/api/auth/google/callback` | Scope Google sign-in, kept in a signed `canvascope_session` cookie |
| `/auth/login`, `/auth/callback`, `/auth/signout` | Google sign-in through Supabase Auth |
| `/api/auth/session` | Reports the signed-in user from either session |
| `/api/integrations/lectra/*` | `bootstrap`, `link-token`, and `exchange` link Lectra to a Scope account; `reminders` accepts reminders from Lectra |
| `/api/reminders` | Lists reminders for the signed-in user |
| `/api/risc-receiver` | Forwards Google Cross-Account Protection events to the Supabase `risc-receiver` function |
| `/api/public/usage` | A cached, public usage aggregate, from the hand-checked counts in `src/lib/usage.ts`. |
| `/api/internal/social-snapshot` | A bearer-token snapshot for the social automation |
| `/api/admin/metrics` | Activity counts for user IDs in `SCOPE_ADMIN_USER_IDS`; a 404 for everyone else |
| `/api/waitlist` | Agent Workspace waitlist sign-ups, with a honeypot, a time trap, and a per-instance rate limit |

## Run it

You need Node.js and npm.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
node --test tests/*.test.mts
npm run build      # fails if neither feed in public/updates/ has a release
```

### Search index

The sitemap, `llms.txt`, and search share the [public page registry](src/lib/public-pages.ts). The catalog also reads the guide, comparison, news, campus, and press asset registries. Add public sites to [sites.ts](src/lib/sites.ts) and additional links to [links.ts](src/lib/search/links.ts).

With the local site running, refresh the search data after editing page copy or publishing documentation. Run the scripts with Node 24.

```bash
node scripts/sync-search-pages.mts http://localhost:3000
node scripts/sync-search-docs.mts
node --test tests/site-search.test.mts
```

The first command reads public page content and the section links in article outlines. The second checks the published documentation list against its sitemap. Review the generated `pages.json` and `docs.json` in `src/lib/search/` with the content change. Campus results link to `/start/` so searches never increment QR scans. Private records, API routes, and authorization callbacks stay out of the catalog.

### Environment

The API routes read these variables from `.env.local` locally, or from the Vercel project in production. Never commit them.

| Variable | Used by |
|---|---|
| `NEXT_PUBLIC_SITE_URL` or `SITE_URL` | Absolute URLs and auth redirects |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `_ANON_KEY`) | Supabase client; falls back to the project in `src/lib/supabase/config.ts` |
| `NEXT_PRIVATE_SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase access: waitlist, reminders, usage, and metrics |
| `CANVASCOPE_AUTH_BASE_URL`, `CANVASCOPE_SESSION_SECRET` | Scope Google sign-in; the secret is required in production |
| `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` | Scope Google sign-in |
| `SCOPE_ADMIN_USER_IDS` | Who can read `/api/admin/metrics` |
| `SOCIAL_SNAPSHOT_BEARER_TOKEN` | `/api/internal/social-snapshot` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console verification tag |

To ship a Lectra for Mac release, run `scripts/publish-receiver-release.sh` with the appcast from the `lectra-ios` build. It never commits. [`docs/RECEIVER_DISTRIBUTION.md`](docs/RECEIVER_DISTRIBUTION.md) explains the contract.

## Docs

- [`docs/DESIGN.md`](docs/DESIGN.md): the design system for public pages.
- [`docs/LECTRA_SCOPE_INTEGRATION.md`](docs/LECTRA_SCOPE_INTEGRATION.md): sign-in, Lectra linking, reminders, and the RISC receiver.
- [`docs/RECEIVER_DISTRIBUTION.md`](docs/RECEIVER_DISTRIBUTION.md): hosting Lectra for Mac downloads and update feeds.
- [`docs/ACTIVITY_METRICS.md`](docs/ACTIVITY_METRICS.md): where the usage numbers come from.
- [`AGENTS.md`](AGENTS.md) and [`CLAUDE.md`](CLAUDE.md): rules for coding agents, including the Scope Ops autofix workflow.

## Maintainer

Noel Sason builds and maintains the site. The Scope Ops agent opens draft pull requests for issues labeled `claude:fix`, and Noel reviews and merges them.
