# TripMind

AI-powered travel planning workspace built with Next.js 16 (App Router, Cache Components & Partial Prefetching), Drizzle ORM + Neon Postgres, Better Auth (Google OAuth + Google Calendar sync), and OpenAI Agents (`@openai/agents`).

## Features

- **Google Authentication & Calendar Export**: Sign in with Google via Better Auth and push planned trip activities directly to Google Calendar (`https://www.googleapis.com/auth/calendar.events`).
- **Trip Drafts & Dashboard**: Create trip drafts (`origin`, `destination`, `startDate`, `days`, `budget`, `preferences`), filter by `All` / `Planned` / `Drafts`, search, sort, and delete trips.
- **Streaming AI Itinerary Planner**: Streams tool activity and day-by-day trip plans (`summary`, `flight`, `hotel`, `days`) into Postgres JSONB via `/api/plan`.
- **Shimmer Loading UI**: Layout-matched shimmer skeletons across routes (`loading.tsx`, `<Suspense>`) and client states.

## Tech Stack

- **Framework**: Next.js `16.5.1` (Turbopack, `cacheComponents: true`, `partialPrefetching: true`), React `19.3.1`, TypeScript
- **UI**: Tailwind CSS v4, shadcn/ui (`base-vega` / `@base-ui/react`), Lucide & Remix icons, TanStack React Query
- **Database**: Neon Serverless Postgres + Drizzle ORM (`db/auth-schema.ts`, `db/trip-schema.ts`)
- **Auth**: Better Auth (`better-auth`) with Google OAuth
- **AI**: `@openai/agents`

---

## Local Setup

### 1. Prerequisites

- Node.js 20+ and `npm`
- A [Neon](https://neon.tech) (or PostgreSQL) database
- A Google Cloud project with OAuth 2.0 credentials and the **Google Calendar API** enabled
- An OpenAI API key

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root with the following variables:

```env
# PostgreSQL / Neon connection string
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"

# Better Auth
BETTER_AUTH_SECRET="your-random-32-char-secret"
BETTER_AUTH_URL="http://localhost:3000"

# Google OAuth (Google Cloud Console)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# OpenAI Agents
OPENAI_API_KEY="sk-..."
# Optional override (defaults to gpt-4o-mini)
OPENAI_MODEL="gpt-4o-mini"
```

#### Google Cloud OAuth setup

1. In Google Cloud Console, enable the **Google Calendar API**.
2. Configure the OAuth consent screen and add the scopes used in `lib/auth.ts`:
   - `email`
   - `profile`
   - `https://www.googleapis.com/auth/calendar.events`
3. Add authorized redirect URIs:
   - Local: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://<your-domain>/api/auth/callback/google`

### 4. Push or migrate the database schema

```bash
# Apply existing Drizzle migrations
npm run db:migrate

# Or push schema directly during development
npm run db:push
```

Optional: inspect tables with Drizzle Studio:

```bash
npm run db:studio
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle and run TypeScript check |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint across the repository |
| `npm run db:generate` | Generate Drizzle SQL migrations |
| `npm run db:migrate` | Run Drizzle migrations |
| `npm run db:push` | Push Drizzle schema to database |
| `npm run db:studio` | Open Drizzle Studio |

---

## Practical Real-Time Data Integration Roadmap

Currently, `features/ai/agents/travel-planner-agent.ts` has `tools: travelTools` commented out and `features/ai/data/mock-travel.ts` holds static mock flight/hotel data. To upgrade TripMind from mock/LLM-generated data to trusted real-time data:

1. **Enrich `features/trip/data/cities.ts` with geographic & airport metadata**
   - Expand each city entry beyond a plain string to `{ name, iataCode, lat, lon, countryCode }` (using OpenFlights or GeoNames).
   - `iataCode` enables live flight APIs (`JFK`/`NYC`, `HND`/`TYO`), while `lat`/`lon` enables accurate POI radius searches and weather lookups.
2. **Implement 4 `@openai/agents` tools and enable `tools` in `travelPlannerAgent`**
   - `search_flights` → **SerpApi (Google Flights)** for read-only live prices/stops/durations, or **Duffel** for booking-ready airline offers. *(Note: Amadeus Self-Service free tier was decommissioned in July 2026.)*
   - `search_hotels` → **SerpApi (Google Hotels)** for live rates/ratings/amenities, or **LiteAPI** for bookable hotel inventory.
   - `search_places` → **Geoapify Places API** (commercial-friendly free tier with attribution) or **OpenTripMap** to ground daily activities in real venues and attractions.
   - `get_weather` → **Open-Meteo** (keyless, non-commercial free tier) to check real forecasts for `startDate` and tailor indoor/outdoor activities.
3. **Cache external API responses in Postgres**
   - Store tool lookup results in a cache table keyed by `(provider, queryKey, date)` with a short TTL (e.g. a few hours) so repeated generations and refreshes don't exhaust API quotas or add latency.

---

## Production Deployment Checklist

Before deploying (e.g. to Vercel):

1. **Set production environment variables**: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (your `https://` production URL), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `OPENAI_API_KEY`.
2. **Update `lib/auth-client.ts`**: Remove the hardcoded `baseURL: "http://localhost:3000"` (omit `baseURL` for same-origin or read from an env var) so client auth and sign-out work on your production domain.
3. **Update Google OAuth redirect URI**: Add `https://<your-domain>/api/auth/callback/google` in Google Cloud Console.
4. **Verify build & lint gates**: Ensure `npm run build` and `npm run lint` pass cleanly with zero TypeScript or ESLint errors.
5. **Mount toast notifications & app metadata**: Mount `<Toaster />` in `app/layout.tsx` and update the default `metadata` title/description.
