import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreditDisplay } from "@/components/credit-display";
import { BuyCreditsButton } from "@/components/buy-credits-button";

export default async function CreditsPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Credits</h1>
        <p className="text-muted-foreground mt-1">
          Manage your AI analysis credits
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Current Balance</CardTitle>
            <CardDescription>Your available credits</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <CreditDisplay userId={session.user.id} large />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Buy Credits</CardTitle>
            <CardDescription>
              Purchase more credits to run AI analyses. Each analysis costs 1
              credit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BuyCreditsButton />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How Credits Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• New accounts receive 10 free credits on sign-up</p>
          <p>• Each AI image analysis costs 1 credit</p>
          <p>• Credits never expire</p>
          <p>• Purchases are processed securely via Polar</p>
          <p>• Credits are added automatically after payment confirmation</p>
        </CardContent>
      </Card>
    </div>
  );
}
