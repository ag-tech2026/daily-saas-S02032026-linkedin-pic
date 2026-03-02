"use client";

import { env } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function BuyCreditsButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = () => {
    setIsLoading(true);
    // Navigate to BetterAuth's Polar checkout endpoint
    const url = new URL("/api/auth/checkout", env.NEXT_PUBLIC_APP_URL);
    url.searchParams.set("products", env.NEXT_PUBLIC_POLAR_PRODUCT_ID);
    url.searchParams.set(
      "successUrl",
      `${env.NEXT_PUBLIC_APP_URL}/credits?success=true`
    );
    window.location.href = url.toString();
  };

  return (
    <Button onClick={handleCheckout} disabled={isLoading} className="w-full">
      {isLoading ? "Redirecting..." : "Buy 100 Credits"}
    </Button>
  );
}
