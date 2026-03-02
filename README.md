# Next.js 14 AI SaaS Boilerplate

Production-ready SaaS starter built with:

- Next.js 14 (App Router) + TypeScript
- BetterAuth (Google OAuth + session management)
- Neon Postgres + Drizzle ORM
- Inngest (background jobs)
- OpenRouter Vision Model (AI image analysis)
- Polar (credit-based payments)
- Vercel deployment ready

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Auth | BetterAuth + Google OAuth |
| Database | Neon Postgres + Drizzle ORM |
| Background Jobs | Inngest |
| AI | OpenRouter (vision-capable models) |
| Payments | Polar (credit purchases + webhooks) |
| Styling | Tailwind CSS + shadcn/ui |
| Package Manager | pnpm |

---

## Requirements

- Node.js 20+
- pnpm
- Accounts for: Neon, Google Cloud (OAuth), OpenRouter, Polar, Inngest

---

## Running Locally

### 1. Clone and install

```bash
git clone https://github.com/your-username/saas-boilerplate-v2.git
cd saas-boilerplate-v2
pnpm install
```

### 2. Create environment file

```bash
cp .env.example .env.local
```

Fill in each value in `.env.local`:

| Variable | Where to get it |
|----------|----------------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` (for local) |
| `POSTGRES_URL` | [neon.tech](https://neon.tech) → New Project → Connection string |
| `BETTER_AUTH_SECRET` | Run: `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials → Create OAuth 2.0 Client |
| `GOOGLE_CLIENT_SECRET` | Same place as Client ID |
| `OPENROUTER_API_KEY` | [openrouter.ai](https://openrouter.ai) → Keys → Create Key |
| `OPENROUTER_MODEL` | e.g. `openai/gpt-4.1-mini` (default) |
| `POLAR_ACCESS_TOKEN` | [polar.sh](https://polar.sh) → Settings → Developers → Access Tokens |
| `POLAR_WEBHOOK_SECRET` | [polar.sh](https://polar.sh) → Settings → Webhooks → Add endpoint (see below) |
| `POLAR_PRODUCT_ID` | [polar.sh](https://polar.sh) → Products → your credits product → copy ID |
| `NEXT_PUBLIC_POLAR_PRODUCT_ID` | Same value as `POLAR_PRODUCT_ID` |
| `INNGEST_EVENT_KEY` | [inngest.com](https://inngest.com) → Your App → Event Keys |
| `INNGEST_SIGNING_KEY` | [inngest.com](https://inngest.com) → Your App → Signing Key |

**Google OAuth setup:**
Go to Google Cloud Console → APIs & Services → Credentials → Create OAuth 2.0 Client ID.
Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.

**Polar webhook setup (local):**
Use [ngrok](https://ngrok.com) or [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) to expose your local server, then add the webhook in Polar:
- Endpoint URL: `https://your-tunnel-url.ngrok.io/api/polar/webhook`
- Events: `order.paid`

### 3. Run database migrations

```bash
pnpm db:generate
pnpm db:migrate
```

### 4. Start the development server

```bash
pnpm dev
```

App runs at **http://localhost:3000**

### 5. Start the Inngest dev server (separate terminal)

```bash
pnpm dlx inngest-cli@latest dev
```

Inngest Dev UI runs at **http://localhost:8288** — shows registered functions and lets you trigger test events.

> Both the Next.js server and Inngest CLI must be running at the same time during local development.

---

## Deploying to Vercel (Production)

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial boilerplate"
git push origin main
```

### 2. Import project in Vercel

1. Go to [vercel.com](https://vercel.com) → Add New Project
2. Import your GitHub repository
3. Framework preset: **Next.js** (auto-detected)
4. Do **not** deploy yet — add env vars first

### 3. Add environment variables in Vercel

In Vercel → Project Settings → Environment Variables, add all variables from your `.env.local` with production values:

| Variable | Production value |
|----------|----------------|
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` (your actual Vercel URL) |
| `POSTGRES_URL` | Your Neon connection string (same as local) |
| `BETTER_AUTH_SECRET` | Same secret as local (or generate a new one) |
| `GOOGLE_CLIENT_ID` | Same as local |
| `GOOGLE_CLIENT_SECRET` | Same as local |
| `OPENROUTER_API_KEY` | Same as local |
| `OPENROUTER_MODEL` | Same as local |
| `POLAR_ACCESS_TOKEN` | Your **production** Polar access token |
| `POLAR_WEBHOOK_SECRET` | New webhook secret for the production webhook |
| `POLAR_PRODUCT_ID` | Your Polar product ID |
| `NEXT_PUBLIC_POLAR_PRODUCT_ID` | Same as `POLAR_PRODUCT_ID` |
| `INNGEST_EVENT_KEY` | Your Inngest event key |
| `INNGEST_SIGNING_KEY` | Your Inngest signing key |

### 4. Update Google OAuth redirect URI

In Google Cloud Console → OAuth 2.0 Credentials → your client → add:
```
https://your-app.vercel.app/api/auth/callback/google
```

### 5. Set up Polar production webhook

In [polar.sh](https://polar.sh) → Settings → Webhooks → Add endpoint:
- **Endpoint URL:** `https://your-app.vercel.app/api/polar/webhook`
- **Events:** `order.paid`
- Copy the generated **Webhook Secret** and set it as `POLAR_WEBHOOK_SECRET` in Vercel

### 6. Connect Inngest to production

In [inngest.com](https://inngest.com) → Apps → Sync:
- **App URL:** `https://your-app.vercel.app/api/inngest`
- Inngest will discover and register your functions automatically

### 7. Deploy

Click **Deploy** in Vercel (or push a new commit — Vercel deploys automatically on push to `main`).

### 8. Run database migrations for production

If this is a fresh production database, run migrations from your local machine pointing at the production Neon database:

```bash
POSTGRES_URL="your-neon-production-url" pnpm db:migrate
```

---

## Background Jobs (Inngest)

### Local development

```bash
# Terminal 1 — Next.js app
pnpm dev

# Terminal 2 — Inngest dev server
pnpm dlx inngest-cli@latest dev
```

The Inngest CLI connects to your local app at `http://localhost:3000/api/inngest` and provides a UI at `http://localhost:8288`.

### Production

Inngest syncs with your deployed app via the `/api/inngest` endpoint. Functions run in the cloud and retry automatically on failure.

---

## Payment Flow (Polar → Credits)

1. User clicks "Buy Credits" → redirected to Polar checkout
2. User completes payment
3. Polar sends `order.paid` webhook to `/api/polar/webhook`
4. Webhook validates signature and sends event to Inngest
5. Inngest `processCreditPurchase` function runs in background:
   - Checks `polar_order_id` for duplicates (idempotency)
   - Adds credits to user account
   - Records purchase
6. Credits appear in user's dashboard

---

## AI Vision Processing Flow

1. Client POSTs to `/api/ai/analyze` with `imageUrl` and `prompt`
2. API creates an `ai_analyses` record with status `pending`
3. Inngest `runAiAnalysis` event is triggered
4. Background job:
   - Sets status to `processing`
   - Deducts 1 credit (with retry-safe deduction flag)
   - Calls OpenRouter vision model
   - Saves result, sets status to `completed`
   - Refunds credit if AI call fails
5. Client can poll or display the analysis history on dashboard

---

## Project Structure

```
src/
  app/
    page.tsx                        # Landing page
    layout.tsx                      # Root layout
    globals.css                     # Tailwind + shadcn CSS vars
    (auth)/
      login/page.tsx                # Google OAuth login page
    (dashboard)/
      layout.tsx                    # Auth-protected dashboard layout
      dashboard/page.tsx            # Dashboard with stats + analysis history
      credits/page.tsx              # Credits balance + buy credits
    api/
      auth/[...all]/route.ts        # BetterAuth catch-all handler
      polar/webhook/route.ts        # Polar webhook → Inngest event
      inngest/route.ts              # Inngest functions endpoint
      ai/analyze/route.ts           # Trigger AI analysis job
  lib/
    env.ts                          # Zod environment validation
    db.ts                           # Neon HTTP driver singleton
    auth.ts                         # BetterAuth config (server-only)
    auth-client.ts                  # BetterAuth client (browser)
    credits.ts                      # Credit deduction/addition helpers
    polar.ts                        # Polar SDK client
    openrouter.ts                   # OpenRouter vision API wrapper
    utils.ts                        # cn() Tailwind helper
    inngest/client.ts               # Inngest client
  db/
    schema.ts                       # Drizzle schema (all tables)
    index.ts                        # Re-exports
  inngest/
    functions/
      billing.ts                    # processCreditPurchase function
      ai-analysis.ts                # runAiAnalysis function
      index.ts                      # Function registry
  components/
    ui/
      button.tsx                    # shadcn Button
      card.tsx                      # shadcn Card
      badge.tsx                     # shadcn Badge
    auth-button.tsx                 # Sign In / Sign Out toggle
    credit-display.tsx              # Shows credit balance (server)
    buy-credits-button.tsx          # Triggers Polar checkout (client)
    sign-out-button.tsx             # Sign out button (client)
  middleware.ts                     # Next.js middleware
```

---

## Useful Commands

```bash
# Development
pnpm dev          # Start Next.js dev server
pnpm lint         # Run ESLint
pnpm typecheck    # Run TypeScript type checker

# Database
pnpm db:generate  # Generate Drizzle migrations from schema
pnpm db:migrate   # Apply migrations to database
pnpm db:push      # Push schema directly (no migration files)
pnpm db:studio    # Open Drizzle Studio (visual DB editor)

# Build
pnpm build        # Production build
pnpm start        # Start production server
```

---

## Architecture Principles

- Webhooks remain lightweight — hand off to Inngest immediately
- Heavy work (AI, credits) runs in background jobs with retries
- Credit system enforced at DB level — no negative balances
- Idempotent payment handling via `polar_order_id` unique constraint
- Vision AI runs asynchronously — returns 202 immediately
- Credits deducted with a `creditsDeducted` flag to survive retries
- Fully serverless compatible (Neon HTTP driver, no persistent connections)

---

## License

MIT
