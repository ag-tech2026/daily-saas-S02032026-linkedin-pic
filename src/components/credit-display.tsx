import { db } from "@/lib/db";
import { credits } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";

interface CreditDisplayProps {
  userId: string;
  large?: boolean;
}

export async function CreditDisplay({ userId, large }: CreditDisplayProps) {
  const userCredits = await db.query.credits.findFirst({
    where: eq(credits.userId, userId),
  });

  const balance = userCredits?.balance ?? 0;

  if (large) {
    return (
      <div className="text-4xl font-bold">
        {balance} <span className="text-xl font-normal text-muted-foreground">Credits</span>
      </div>
    );
  }

  return (
    <Badge variant="secondary">
      {balance} Credits
    </Badge>
  );
}
