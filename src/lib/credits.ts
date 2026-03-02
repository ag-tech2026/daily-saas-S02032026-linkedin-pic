import { db } from "@/lib/db";
import { credits } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function getUserCredits(userId: string) {
  const result = await db.query.credits.findFirst({
    where: eq(credits.userId, userId),
  });
  return result ?? null;
}

export async function deductCredits(
  userId: string,
  amount: number
): Promise<boolean> {
  // DB-level check ensures balance >= amount (no negative balances)
  const result = await db
    .update(credits)
    .set({
      balance: sql`${credits.balance} - ${amount}`,
      totalSpent: sql`${credits.totalSpent} + ${amount}`,
      updatedAt: new Date(),
    })
    .where(
      sql`${credits.userId} = ${userId} AND ${credits.balance} >= ${amount}`
    )
    .returning({ id: credits.id });

  return result.length > 0;
}

export async function addCredits(userId: string, amount: number): Promise<void> {
  await db
    .update(credits)
    .set({
      balance: sql`${credits.balance} + ${amount}`,
      totalPurchased: sql`${credits.totalPurchased} + ${amount}`,
      updatedAt: new Date(),
    })
    .where(eq(credits.userId, userId));
}
