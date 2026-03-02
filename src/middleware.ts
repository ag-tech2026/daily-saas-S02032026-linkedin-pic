import { NextResponse, type NextRequest } from "next/server";

// BetterAuth manages sessions through its API routes.
// This middleware ensures the runtime processes all requests correctly
// and can be extended with route protection logic as needed.
export async function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
