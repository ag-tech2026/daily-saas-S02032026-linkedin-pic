import { inngest } from "@/lib/inngest/client";
import { db } from "@/lib/db";
import { aiAnalyses } from "@/db/schema";
import { deductCredits, addCredits } from "@/lib/credits";
import { analyzeImage } from "@/lib/openrouter";
import { eq } from "drizzle-orm";

const CREDITS_PER_ANALYSIS = 1;

export const runAiAnalysis = inngest.createFunction(
  {
    id: "ai-run-analysis",
    name: "Run AI Image Analysis",
    retries: 3,
  },
  { event: "ai/analyze" },
  async ({ event, step }) => {
    const { analysisId, userId, imageUrl, prompt } = event.data;

    // Step 1: Mark analysis as processing
    await step.run("set-processing", async () => {
      await db
        .update(aiAnalyses)
        .set({ status: "processing", updatedAt: new Date() })
        .where(eq(aiAnalyses.id, analysisId));
    });

    // Step 2: Deduct credits (check creditsDeducted to avoid double-deduction on retry)
    const creditsDeducted = await step.run("deduct-credits", async () => {
      const analysis = await db.query.aiAnalyses.findFirst({
        where: eq(aiAnalyses.id, analysisId),
      });

      if (analysis?.creditsDeducted) {
        return true; // Already deducted on a previous attempt
      }

      const success = await deductCredits(userId, CREDITS_PER_ANALYSIS);

      if (success) {
        await db
          .update(aiAnalyses)
          .set({ creditsDeducted: true, updatedAt: new Date() })
          .where(eq(aiAnalyses.id, analysisId));
      }

      return success;
    });

    if (!creditsDeducted) {
      await db
        .update(aiAnalyses)
        .set({ status: "failed", updatedAt: new Date() })
        .where(eq(aiAnalyses.id, analysisId));

      return { success: false, reason: "Insufficient credits" };
    }

    // Step 3: Call OpenRouter for analysis
    let result: string;
    try {
      result = await step.run("analyze-image", async () => {
        return await analyzeImage(imageUrl, prompt);
      });
    } catch (error) {
      // Refund credits on AI failure
      await step.run("refund-credits", async () => {
        await addCredits(userId, CREDITS_PER_ANALYSIS);
        await db
          .update(aiAnalyses)
          .set({
            status: "failed",
            creditsDeducted: false,
            updatedAt: new Date(),
          })
          .where(eq(aiAnalyses.id, analysisId));
      });

      throw error; // Re-throw to trigger Inngest retry
    }

    // Step 4: Save result and mark completed
    await step.run("save-result", async () => {
      await db
        .update(aiAnalyses)
        .set({ status: "completed", result, updatedAt: new Date() })
        .where(eq(aiAnalyses.id, analysisId));
    });

    return { success: true, analysisId };
  }
);
