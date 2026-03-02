import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { credits, aiAnalyses } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) return null;

  // Parallel fetch credit balance + recent analyses
  const [userCredits, recentAnalyses] = await Promise.all([
    db.query.credits.findFirst({
      where: eq(credits.userId, session.user.id),
    }),
    db.query.aiAnalyses.findMany({
      where: eq(aiAnalyses.userId, session.user.id),
      orderBy: [desc(aiAnalyses.createdAt)],
      limit: 10,
    }),
  ]);

  const statusColors = {
    pending: "secondary",
    processing: "secondary",
    completed: "default",
    failed: "destructive",
  } as const;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {session.user.name}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardDescription>Current Balance</CardDescription>
            <CardTitle className="text-4xl">
              {userCredits?.balance ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Credits available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Total Purchased</CardDescription>
            <CardTitle className="text-4xl">
              {userCredits?.totalPurchased ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Credits purchased</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Total Spent</CardDescription>
            <CardTitle className="text-4xl">
              {userCredits?.totalSpent ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Credits used on AI</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Analyses */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Analyses</CardTitle>
          <CardDescription>Your last 10 AI image analyses</CardDescription>
        </CardHeader>
        <CardContent>
          {recentAnalyses.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No analyses yet. Use the API to analyze your first image!
            </p>
          ) : (
            <div className="space-y-3">
              {recentAnalyses.map((analysis) => (
                <div
                  key={analysis.id}
                  className="flex items-start justify-between rounded-lg border p-4"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {analysis.prompt ?? "No prompt"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(analysis.createdAt).toLocaleDateString()}
                    </p>
                    {analysis.result && (
                      <p className="text-sm mt-2 text-muted-foreground line-clamp-2">
                        {analysis.result}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant={statusColors[analysis.status] ?? "secondary"}
                    className="ml-4 shrink-0"
                  >
                    {analysis.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
