import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { aiAnalyses } from "@/db/schema";
import { inngest } from "@/lib/inngest/client";
import { z } from "zod";

const analyzeSchema = z.object({
  imageUrl: z.string().url(),
  prompt: z.string().min(1).max(1000),
});

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = analyzeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { imageUrl, prompt } = parsed.data;
  const analysisId = crypto.randomUUID();
  const idempotencyKey = crypto.randomUUID();

  // Create analysis record with pending status
  await db.insert(aiAnalyses).values({
    id: analysisId,
    userId: session.user.id,
    idempotencyKey,
    status: "pending",
    imageUrl,
    prompt,
    creditsDeducted: false,
  });

  // Trigger background processing via Inngest
  await inngest.send({
    name: "ai/analyze",
    data: {
      analysisId,
      userId: session.user.id,
      imageUrl,
      prompt,
      idempotencyKey,
    },
  });

  return NextResponse.json({ analysisId }, { status: 202 });
}
