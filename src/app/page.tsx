import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { AuthButton } from "@/components/auth-button";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight">
            Next.js 14 SaaS Boilerplate
          </h1>
          <p className="text-xl text-muted-foreground">
            Production-ready template with AI vision, credit-based payments,
            and background job processing.
          </p>
        </div>

        <div className="flex items-center justify-center gap-4">
          {session ? (
            <Button asChild size="lg">
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          ) : (
            <AuthButton />
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
          {[
            "Next.js 14 App Router",
            "BetterAuth + Google OAuth",
            "Neon Postgres + Drizzle",
            "Inngest Background Jobs",
            "OpenRouter Vision AI",
            "Polar Credit Payments",
          ].map((feature) => (
            <div
              key={feature}
              className="rounded-lg border bg-card p-3 text-card-foreground"
            >
              {feature}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
