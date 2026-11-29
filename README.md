# Pulseboard: Personalized Content Dashboard

News, movie recommendations and social posts in one customisable dashboard.
Built with **Next.js 16 (App Router), React 19, TypeScript, Redux Toolkit / RTK Query, Tailwind CSS 4, Framer Motion and react-i18next**.

## Quick start

Requires Node.js 20.9 or newer.

```bash
npm ci
npm run dev          # http://localhost:3000
```

No API keys are needed: the app ships with **fictional sample data** and says so on screen.

Production build: `npm run build && npm start`

## Live data (optional)

```bash
cp .env.example .env.local     # then fill in the values and restart
```

| Variable | Purpose | Without it |
| --- | --- | --- |
| `NEWS_API_KEY` | Headlines and search from [NewsAPI](https://newsapi.org) | Sample news |
| `TMDB_API_KEY` | Recommendations from [TMDB](https://www.themoviedb.org) (v3 key or v4 token) | Sample movies |
| `AUTH_SECRET` | Signs session cookies | Random per run; restarting signs users out |

Social posts always come from the built-in mock API, which the brief allows.
If a live provider fails, sample data is served and the UI shows a warning.

Check each provider's terms before deploying. NewsAPI's free developer plan is intended for local development, and TMDB requires attribution in public apps.

## Testing

```bash
npm run lint
npm run typecheck
npm test                 # unit + integration (Jest, Testing Library)
npm run test:coverage    # with coverage thresholds
npx playwright install chromium   # first time only
npm run test:e2e         # builds the app, then runs Playwright on port 3100
```

E2E runs force sample data. If something is already listening on port 3100 it is reused, so stop it first or set `E2E_PORT`.

| Layer | Covers |
| --- | --- |
| Unit | Reducers, persistence validation, ordering helpers, debounce, provider adapters, API routes, session signing |
| Integration | Feed loading / empty / error / partial failure, pagination, search, favourites, reordering, settings, account, translations |
| E2E | Debounced search, drag-and-drop, keyboard reorder, infinite scroll, favourites, preference persistence, authentication, real-time posts, outage recovery, phone layout, axe WCAG A/AA scan |

## Requirements map

| Requirement | Implementation |
| --- | --- |
| Preferences (categories, persisted) | `/settings`, `store/slices/preferencesSlice.ts`, `store/persistence.ts` |
| Three content APIs | `app/api/{news,recommendations,social}` |
| Interactive cards | `components/content/ContentCard.tsx`, `DetailDialog.tsx` |
| Infinite scrolling | RTK Query `infiniteQuery` + `common/InfiniteScroll.tsx` |
| Sidebar, header, responsive layout | `components/layout/` |
| Feed, Trending, Favorites | `/`, `/trending`, `/favorites` |
| Debounced search (400 ms) | `components/content/SearchResults.tsx`, `hooks/useDebounce.ts` |
| Drag-and-drop | Framer Motion, `components/content/SortableGrid.tsx` (also touch handle and arrow keys) |
| Dark mode | CSS custom properties in `app/globals.css`, light / dark / system |
| Animations | Card hover, section fade, drag motion, skeletons, spinners; reduced-motion respected |
| Authentication (bonus) | Mock sign-in / sign-up and editable profile, `/account` |
| Real-time (bonus) | Server-Sent Events, `app/api/stream`, `hooks/useLiveUpdates.ts` |
| Languages (bonus) | English, Hindi, Spanish |

## Architecture

```
Browser ── RTK Query ──> Next.js route handlers ──> NewsAPI / TMDB (server-side keys)
   │                              └──────────────> sample + mock social data
   └── Redux slices <──> localStorage (validated on load)
```

```
src/
  app/          pages and API routes
  components/   layout, content, common UI
  store/        slices, RTK Query APIs, persistence
  lib/          pure helpers; lib/server holds provider adapters and sessions
  hooks/        debounce, theme, live updates
  i18n/         translations
__tests__/      unit and integration tests
e2e/            Playwright tests
```

Key decisions:

- **One content shape.** Every provider is normalised to `ContentItem`, so the UI is provider-agnostic.
- **Partial failure is tolerated.** One failing source shows a notice; only a total failure shows the error screen.
- **Own persistence layer.** Small, validates untrusted storage, and loads after mount to avoid hydration mismatches.
- **Recommendations use history.** Genres of favourited movies are ranked first the next time the feed loads.

## Security

- API keys are read only in server code and never sent to the browser.
- Query parameters are validated and bounded; external links are limited to `http(s)`.
- Sessions use an HMAC-signed, `httpOnly`, `SameSite=Lax` cookie (`Secure` in production).
- CSP and other security headers are set in `next.config.ts`. The CSP permits inline scripts, which Next.js needs without a nonce setup.

## Known limitations

- **Authentication is a demo.** Any valid email with an 8+ character password signs in. There is no user database, and the profile lives only in the session cookie. Replace it with a real identity provider (for example Auth.js) before production use. There is no rate limiting.
- Preferences, favourites and card order are stored per browser, not per account.
- Sample content and live posts are mock data in English; only the interface is translated.
- In live mode, NewsAPI search results are labelled with your first preferred category because NewsAPI returns none.
- On a production build over plain HTTP, some browsers reject the `Secure` cookie. Use HTTPS when deploying.
- Dragging does not auto-scroll the page; use the Home or arrow keys on the drag handle for long moves.

## Deployment

Runs on any Node host or Vercel: import the repository, set the environment variables, deploy.
The real-time stream holds a connection open, so serverless time limits will cause periodic reconnects.
