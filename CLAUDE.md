# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
pnpm dev              # Start Next.js dev server (localhost:3000)
pnpm lint             # Run ESLint
pnpm typecheck        # Run TypeScript type checker (tsc --noEmit)
pnpm build            # Production build

# Database (Drizzle + Neon)
pnpm db:generate      # Generate migrations from schema changes
pnpm db:migrate       # Apply pending migrations
pnpm db:push          # Push schema directly (no migration files)
pnpm db:studio        # Open Drizzle Studio (visual DB editor)

# Inngest (must run alongside pnpm dev for background jobs)
pnpm dlx inngest-cli@latest dev   # Inngest Dev UI at localhost:8288
```

## Architecture

This is a Next.js 14 App Router SaaS boilerplate with AI image analysis, credit-based payments, and background job processing.

### Request flows

**AI Analysis:** Client POSTs `/api/ai/analyze` → creates `ai_analyses` record (pending) → sends `ai/analyze` Inngest event → returns 202. Background job deducts credit, calls OpenRouter, saves result. Credit is refunded if AI fails; `creditsDeducted` flag prevents double-deduction on retries.

**Payment:** User navigates to `/api/auth/checkout?products=PRODUCT_ID&successUrl=...` (Polar redirect flow) → Polar sends `order.paid` to `/api/polar/webhook` → webhook validates signature and sends `billing/credit-purchase` Inngest event → background job adds 100 credits with idempotency via `polar_order_id` unique constraint.

**Auth protection:** Dashboard routes under `src/app/(dashboard)/` use a Server Component layout that calls `auth.api.getSession()` and redirects to `/login` if no session exists.

### Key library locations

| File | Purpose |
|------|---------|
| `src/lib/env.ts` | Zod-validated env — always import `env` from here, never `process.env` directly |
| `src/lib/auth.ts` | BetterAuth server config (Google OAuth, Polar plugin, new-user credit grant) |
| `src/lib/auth-client.ts` | BetterAuth client — exports `useSession`, `signIn`, `signOut` |
| `src/lib/db.ts` | Neon HTTP driver singleton (use `@neondatabase/serverless`, not `pg`) |
| `src/lib/credits.ts` | `deductCredits`, `addCredits`, `getUserCredits` — DB-level balance enforcement |
| `src/lib/polar.ts` | Polar SDK client (exported as `polarClient`) |
| `src/lib/openrouter.ts` | OpenRouter vision API wrapper |
| `src/lib/inngest/client.ts` | Inngest client singleton |
| `src/db/schema.ts` | All Drizzle table definitions |
| `src/inngest/functions/` | Inngest function definitions (`billing.ts`, `ai-analysis.ts`) |

### Important naming collision
`src/lib/polar.ts` exports the Polar SDK instance as `polarClient`. When importing it in `src/lib/auth.ts`, it is aliased as `polarSdkClient` to avoid collision with the `polarClient` plugin from `@polar-sh/better-auth/client`.

### Database schema
- BetterAuth tables: `user`, `session`, `account`, `verification`
- App tables: `credits` (one row per user, 1:1), `credit_purchases` (unique on `polar_order_id`), `ai_analyses` (unique on `idempotency_key`)
- New users automatically receive 10 free credits via BetterAuth's `databaseHooks.user.create.after`
- `deductCredits` enforces non-negative balance at the SQL level (`WHERE balance >= amount`)

### Inngest event names
- `billing/credit-purchase` — triggered by Polar webhook
- `ai/analyze` — triggered by AI analyze API route

### Polar checkout
Regular checkout uses a redirect (not embed): navigate to `/api/auth/checkout?products=PRODUCT_ID&successUrl=...`. The `polarClient()` plugin on the auth client exposes `checkoutEmbed` for embedded flows if needed.

### Middleware
`src/middleware.ts` is currently a pass-through. Route protection is handled server-side in the `(dashboard)` layout, not in middleware.

## Environment Variables

All 14 env vars are validated on startup via Zod in `src/lib/env.ts`. Server vars throw if missing; client vars (`NEXT_PUBLIC_*`) are validated on both server and client.

```
# Server-only
POSTGRES_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
OPENROUTER_API_KEY, OPENROUTER_MODEL, POLAR_ACCESS_TOKEN, POLAR_WEBHOOK_SECRET,
POLAR_PRODUCT_ID, INNGEST_EVENT_KEY, INNGEST_SIGNING_KEY

# Client-side (NEXT_PUBLIC_)
NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_POLAR_PRODUCT_ID
```
