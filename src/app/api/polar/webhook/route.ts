import { type NextRequest, NextResponse } from "next/server";
import { validateEvent, WebhookVerificationError } from "@polar-sh/sdk/webhooks";
import { env } from "@/lib/env";
import { inngest } from "@/lib/inngest/client";

export async function POST(request: NextRequest) {
  const body = await request.text();

  const webhookHeaders = {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
  };

  let event;
  try {
    event = validateEvent(body, webhookHeaders, env.POLAR_WEBHOOK_SECRET);
  } catch (error) {
    if (error instanceof WebhookVerificationError) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }
    throw error;
  }

  if (event.type === "order.paid") {
    const order = event.data;
    const userId = order.metadata?.userId as string | undefined;
    const polarOrderId = order.id;

    if (!userId) {
      console.error("No userId in Polar order metadata", { polarOrderId });
      return NextResponse.json({ received: true });
    }

    // Send to Inngest for idempotent background processing
    await inngest.send({
      name: "billing/credit-purchase",
      data: {
        userId,
        polarOrderId,
        creditsAmount: 100,
      },
    });
  }

  return NextResponse.json({ received: true });
}
