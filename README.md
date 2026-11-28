# CineSearch

**CineSearch** is a Netflix-inspired movie & TV discovery web app. Browse trending titles, search
movies, shows and people, filter the whole TMDB catalog, open rich detail pages with trailers,
cast, galleries, reviews and where-to-watch info, and keep a personal watchlist and favorites list
with live data from [The Movie Database (TMDB)](https://www.themoviedb.org/).

There is no mock data in the app: every title, person, image, video, review and genre comes from
the TMDB API. TMDB credentials stay on the server and are never sent to the browser.

---

## Tech stack

| Area        | Choice                                                                                        |
| ----------- | --------------------------------------------------------------------------------------------- |
| Framework   | **Next.js 16** (App Router, React Server Components, Cache Components + Partial Prerendering) |
| Language    | TypeScript (strict, no `any`)                                                                 |
| UI          | React 19, Tailwind CSS 4, Framer Motion, Lucide icons                                         |
| Client data | TanStack Query (infinite queries, caching, retries)                                           |
| State       | Zustand + `persist` middleware (localStorage)                                                 |
| Media       | `react-player` (YouTube trailers), Swiper (carousels), `yet-another-react-lightbox`           |
| Images      | `next/image` with a custom TMDB loader (responsive `srcset` from TMDB's CDN sizes)            |
| Security    | Content Security Policy + security headers, per-client rate limiting (Upstash or in-memory)   |
| Monitoring  | Sentry (optional, by DSN), Vercel Analytics & Speed Insights (on Vercel)                      |
| Quality     | ESLint 9 (flat config), Prettier (+ Tailwind class sorting)                                   |
| Hosting     | Vercel-ready (no custom server, no extra config required)                                     |

## Features

- **Home** — auto-rotating hero (10 s, pauses on hover/focus/hidden tab/reduced motion, manual
  controls), a _Recently Viewed_ row, and 11 horizontally scrolling rows: Trending Today, Trending
  This Week, Popular, Top Rated, Now Playing, Upcoming, Action, Comedy, Horror, Popular TV and Top
  Rated TV. Each row server-renders 12 cards and loads the rest on first scroll; rows below the
  fold use `content-visibility: auto`.
- **Media cards** — 2:3 posters, rating, year, Movie/TV badge, hover overlay with _Play Trailer_,
  _Add to Watchlist_, _Add to Favorites_ and _More Info_. Trailers are fetched **only** when
  Play is pressed.
- **Search** — 500 ms debounced search across movies, TV shows and people, `?q=` URL sync,
  All/Movies/TV/People tabs, infinite scroll, `Ctrl+K` / `⌘K` shortcut from anywhere.
- **Discover** — type, multi-genre, keywords, year range, rating range, runtime range, language,
  region, release status and sort; desktop sidebar + mobile drawer, _Apply_, _Reset All_,
  _Feeling Lucky_, shareable URL params, infinite scroll.
- **Movie / TV detail** — backdrop hero, poster, tagline, **age rating** (regional certification),
  rating, runtime, genres, director/writers or creators, budget/revenue or networks, trailer modal,
  watchlist/favorites/share, tabs for Overview, Cast & Crew, (Seasons), Media (videos, posters,
  backdrops + lightbox), Reviews and More Like This (TMDB recommendations, falling back to
  similar titles); info sidebar with **where to watch** (stream / free / ads / rent / buy, JustWatch data),
  status, language, companies, clickable **keywords** and IMDb/website/Facebook/X/Instagram links.
- **TV seasons** — accordion of seasons; episodes (still, number, date, runtime, rating, overview)
  are loaded lazily when a season is opened.
- **Person** — photo, department, birthday/age, birthplace, expandable biography, “Known For” row,
  filmography table (All/Movies/TV filter; newest/oldest/popularity sort) and photo gallery.
- **Genre pages** — `/genre/movie/28`, `/genre/tv/18` with Movie/TV toggle (mapped to the
  equivalent genre), year, rating and sort filters, infinite scroll.
- **Watchlist & Favorites** — persisted in localStorage (`cinesearch-watchlist`,
  `cinesearch-favorites`), duplicate-proof, validated on load, sort (date added/title/rating),
  filter (all/movies/TV), remove, clear-all with confirmation, synced across browser tabs, and
  **JSON export / import** (imports are validated and merged without duplicates).
- **Recently viewed** — the last 20 opened titles (`cinesearch-recent`), shown on the home page.
- **Share** — native Web Share API, falling back to copying the link (toast confirmation).
- **States everywhere** — skeletons, loading routes, empty states, error boundaries with retry,
  custom 404 pages, image placeholders for missing posters/backdrops/profiles.
- **SEO** — page titles and descriptions, Open Graph/Twitter images, canonical URLs, JSON-LD,
  `robots.txt`, `sitemap.xml`, web manifest and a generated default OG image.
- **Accessibility** — semantic landmarks, skip link, labelled controls, keyboard-operable tabs,
  carousels and menus, focus-trapped modals (ESC / backdrop close, focus restore), visible focus
  rings, `prefers-reduced-motion` support, live regions for result counts and toasts.

## Pages

| Route                      | Description                                              |
| -------------------------- | -------------------------------------------------------- |
| `/`                        | Home: hero + content rows                                |
| `/search?q=&type=`         | Search (all / movie / tv / person)                       |
| `/discover?type=&genres=…` | Advanced filters (incl. `keywords=1,2`)                  |
| `/movie/[id]`              | Movie details                                            |
| `/tv/[id]`                 | TV show details with seasons & episodes                  |
| `/person/[id]`             | Person details & filmography                             |
| `/genre/[mediaType]/[id]`  | Genre browser (`mediaType` is `movie` or `tv`, else 404) |
| `/watchlist`               | Saved to watch later                                     |
| `/favorites`               | Favorite titles                                          |

Internal API routes (allowlisted, validated, rate-limited, no generic proxy): `GET /api/search`,
`GET /api/discover`, `GET /api/trailer`, `GET /api/season`.

## Installation

Requirements: **Node.js 20.19+ (20.x), 22.13+ (22.x), or 24+** and npm.

```bash
npm install
```

Dependency overrides keep vulnerable minimatch 7–10 releases on patched 11.x
(GHSA-g3hv-75wg-m249). The ESLint plugin overrides align their peer dependencies
with ESLint 10, which Next.js 16.4 supports. Review these overrides when the
upstream TypeScript ESLint and React lint plugins update their dependency ranges.

Then create your local environment file:

```bash
cp .env.example .env.local
```

and set `TMDB_ACCESS_TOKEN` (see below).

## Environment variables

| Variable                    | Required    | Description                                                                                                                       |
| --------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `TMDB_ACCESS_TOKEN`         | Yes\*       | TMDB **API Read Access Token** (v4 auth, sent as `Authorization: Bearer …`). Get it at <https://www.themoviedb.org/settings/api>. |
| `TMDB_API_KEY`              | No          | TMDB v3 API key, used only if no access token is set.                                                                             |
| `TMDB_BASE_URL`             | No          | Defaults to `https://api.themoviedb.org/3`. Only `https://` URLs are accepted.                                                    |
| `NEXT_PUBLIC_APP_URL`       | Recommended | Public site URL used for canonical URLs, Open Graph and the sitemap (e.g. `https://cinesearch.vercel.app`).                       |
| `UPSTASH_REDIS_REST_URL`    | No          | With the token below, enables global rate limiting through Upstash Redis.                                                         |
| `UPSTASH_REDIS_REST_TOKEN`  | No          | Upstash REST token (server-only).                                                                                                 |
| `SENTRY_DSN`                | No          | Enables server-side error reporting to Sentry.                                                                                    |
| `NEXT_PUBLIC_SENTRY_DSN`    | No          | Enables browser error reporting to Sentry (a DSN is not a secret).                                                                |
| `SENTRY_TRACES_SAMPLE_RATE` | No          | Sentry performance sampling rate, default `0.1`.                                                                                  |

\* One of `TMDB_ACCESS_TOKEN` or `TMDB_API_KEY` is needed for real data. Without credentials the
project still **builds** and runs; pages show a “Connect CineSearch to TMDB” notice and API routes
return `503 not_configured`.

> Never prefix the TMDB variables with `NEXT_PUBLIC_` — that would expose them to the browser.

## Development

```bash
npm run dev
```

Open <http://localhost:3000>.

Other scripts:

```bash
npm run lint          # ESLint (flat config)
npm run type-check    # next typegen && tsc --noEmit
npm run format        # Prettier write
npm run format:check  # Prettier check
```

## Build

```bash
npm run build
npm run start
```

`npm run build` succeeds with or without TMDB credentials. With credentials, the home page and the
10 most popular movies, shows and people are prerendered; other titles are rendered on first visit
and then cached. Without credentials, data sections are rendered at request time.

## Deployment (Vercel)

1. Push the project to a Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel, **Add New → Project** and import the repository. The Next.js preset is detected
   automatically (build command `next build`, no output directory override needed).
3. Under **Settings → Environment Variables** add `TMDB_ACCESS_TOKEN` and `NEXT_PUBLIC_APP_URL`
   (your production URL) for Production and Preview. Optionally add the Upstash and Sentry
   variables.
4. Enable **Analytics** and **Speed Insights** in the Vercel dashboard if you want them; the
   components only render on Vercel (`VERCEL=1`).
5. Deploy. Later pushes redeploy automatically.

## Security

- TMDB requests happen only in server code (`lib/tmdb.ts`, `import "server-only"`); the browser
  only talks to CineSearch's own typed, allowlisted API routes.
- **Content Security Policy** and security headers (HSTS, `X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) are set in `next.config.ts`. The CSP
  allows only TMDB images, YouTube embeds/thumbnails, Sentry and Vercel analytics endpoints.
- **Rate limiting** — `/api/search` and `/api/discover` allow 60 requests/min per client,
  `/api/trailer` and `/api/season` 120/min, answering `429` with `Retry-After`. With Upstash
  configured the limit is global (sliding window); otherwise each server instance keeps an
  in-memory counter.

## Folder structure

```txt
instrumentation.ts, instrumentation-client.ts   Sentry + structured error logs
app/
  layout.tsx, page.tsx, loading.tsx, error.tsx, not-found.tsx, opengraph-image.tsx
  robots.ts, sitemap.ts, manifest.ts, icon.svg, global-error.tsx, globals.css
  search/ discover/ watchlist/ favorites/
  movie/[id]/ tv/[id]/ person/[id]/        page.tsx, loading.tsx, not-found.tsx
  genre/[mediaType]/[id]/                  page.tsx, loading.tsx
  api/search  api/discover  api/trailer  api/season   (route.ts each)
components/
  layout/   Navbar, NavLinks, MobileNav, SearchShortcut, Footer, Logo, PageContainer
  home/     HeroSection, ContentRow, MediaRow, RecentlyViewedRow, SetupNotice
  media/    MediaCard, CardQuickActions, CardLabels, MediaGrid, DetailHero, MovieHero, TVHero,
            MediaActions, CastGrid, CastCarousel, VideoGrid, VideoModal, ImageGallery,
            LightboxViewer, ReviewList, SeasonList, InfoSidebar, WatchProviders, ExternalLinks,
            DetailSection, SectionError, TrackRecentlyViewed
  search/   SearchBar, SearchTabs, SearchResults, SearchView
  discover/ FilterControls, FilterSidebar, FilterDrawer, FilterActions, DiscoverResults, DiscoverView
  person/   PersonHeader, Biography, FilmographyTable, PersonCard, PersonResultCard
  genre/    GenreView
  library/  LibraryView (watchlist + favorites, export/import)
  icons/    BrandIcons
  ui/       Button, Badge, Card, Modal, Tabs, Toast, Skeleton, EmptyState, ErrorState, …
hooks/      useSearch, useDiscover, useTrailer, useWatchlist, useFavorites, useShare, …
lib/        tmdb, queries, home, availability, static-params, rate-limit, monitoring,
            image, tmdb-image-loader, normalize, discover, validators, credits, person, detail,
            seo, api-client, api-response, formatters, constants, utils
lib/i18n/   config, format, server, dictionaries/en.ts
providers/  AppProviders, I18nProvider, QueryProvider, ToastProvider, TrailerProvider,
            ImageConfigProvider, StoreHydration
store/      watchlistStore, favoritesStore, recentStore, libraryUtils
types/      tmdb, movie, tv, person, media, store
```

## TMDB attribution and terms

This product uses the TMDB API but is not endorsed or certified by TMDB.

Data and images are provided by [The Movie Database (TMDB)](https://www.themoviedb.org/).
Where-to-watch data is provided by [JustWatch](https://www.justwatch.com/) through TMDB and is
attributed next to the providers, as JustWatch requires.
