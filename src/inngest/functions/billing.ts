import { inngest } from "@/lib/inngest/client";
import { db } from "@/lib/db";
import { creditPurchases } from "@/db/schema";
import { addCredits } from "@/lib/credits";
import { eq } from "drizzle-orm";

export const processCreditPurchase = inngest.createFunction(
  {
    id: "billing-process-credit-purchase",
    name: "Process Credit Purchase",
    retries: 5,
  },
  { event: "billing/credit-purchase" },
  async ({ event, step }) => {
    const { userId, polarOrderId, creditsAmount } = event.data;

    // Step 1: Check for existing purchase (idempotency guard)
    const existingPurchase = await step.run(
      "check-existing-purchase",
      async () => {
        return await db.query.creditPurchases.findFirst({
          where: eq(creditPurchases.polarOrderId, polarOrderId),
        });
      }
    );

    if (existingPurchase) {
      return {
        skipped: true,
        reason: "Purchase already processed",
        polarOrderId,
      };
    }

    // Step 2: Add credits to user account
    await step.run("add-credits", async () => {
      await addCredits(userId, creditsAmount);
    });

    // Step 3: Record the purchase for idempotency
    await step.run("record-purchase", async () => {
      await db.insert(creditPurchases).values({
        id: crypto.randomUUID(),
        userId,
        polarOrderId,
        creditsAmount,
      });
    });

    return {
      success: true,
      userId,
      polarOrderId,
      creditsAmount,
    };
  }
);
