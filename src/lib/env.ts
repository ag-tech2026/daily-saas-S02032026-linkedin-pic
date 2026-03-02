import { z } from "zod";

const serverSchema = z.object({
  POSTGRES_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(1),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  OPENROUTER_API_KEY: z.string().min(1),
  OPENROUTER_MODEL: z.string().default("openai/gpt-4.1-mini"),
  POLAR_ACCESS_TOKEN: z.string().min(1),
  POLAR_WEBHOOK_SECRET: z.string().min(1),
  POLAR_PRODUCT_ID: z.string().min(1),
  INNGEST_EVENT_KEY: z.string().min(1),
  INNGEST_SIGNING_KEY: z.string().min(1),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_POLAR_PRODUCT_ID: z.string().min(1),
});

function validateEnv() {
  const clientEnv = clientSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_POLAR_PRODUCT_ID: process.env.NEXT_PUBLIC_POLAR_PRODUCT_ID,
  });

  if (!clientEnv.success) {
    console.error(
      "❌ Invalid client environment variables:",
      clientEnv.error.flatten().fieldErrors
    );
    throw new Error("Invalid client environment variables");
  }

  // Only validate server vars on the server side
  if (typeof window === "undefined") {
    const serverEnv = serverSchema.safeParse(process.env);

    if (!serverEnv.success) {
      console.error(
        "❌ Invalid server environment variables:",
        serverEnv.error.flatten().fieldErrors
      );
      throw new Error("Invalid server environment variables");
    }

    return {
      ...serverEnv.data,
      ...clientEnv.data,
    };
  }

  return {
    ...clientEnv.data,
    // Provide typed stubs for client-side (values will be undefined at runtime)
    POSTGRES_URL: "",
    BETTER_AUTH_SECRET: "",
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
    OPENROUTER_API_KEY: "",
    OPENROUTER_MODEL: "openai/gpt-4.1-mini",
    POLAR_ACCESS_TOKEN: "",
    POLAR_WEBHOOK_SECRET: "",
    POLAR_PRODUCT_ID: "",
    INNGEST_EVENT_KEY: "",
    INNGEST_SIGNING_KEY: "",
  } as const;
}

export const env = validateEnv();
