import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { polar, checkout, portal } from "@polar-sh/better-auth";
import { db } from "@/lib/db";
import { polarClient as polarSdkClient } from "@/lib/polar";
import * as schema from "@/db/schema";
import { credits } from "@/db/schema";
import { env } from "@/lib/env";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.NEXT_PUBLIC_APP_URL,
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // Grant 10 free credits to every new user
          await db.insert(credits).values({
            id: crypto.randomUUID(),
            userId: user.id,
            balance: 10,
            totalPurchased: 0,
            totalSpent: 0,
          });
        },
      },
    },
  },
  plugins: [
    polar({
      client: polarSdkClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          successUrl: `${env.NEXT_PUBLIC_APP_URL}/credits?success=true`,
        }),
        portal(),
      ],
    }),
  ],
});
