import type { NextRequest, NextResponse } from "next/server";

import { neonAuth } from "@/features/auth/server";

/** Finishes Google sign-in and refreshes the session cookie before a page reads it. */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  return neonAuth().middleware({ publicRoutes: ["/", "/c", "/design-system"] })(request);
}

export const config = {
  matcher: [
    { source: "/", has: [{ type: "query", key: "neon_auth_session_verifier" }] },
    { source: "/", has: [{ type: "cookie", key: "__Secure-neon-auth.session_token" }] },
    { source: "/c/:chatId", has: [{ type: "cookie", key: "__Secure-neon-auth.session_token" }] },
    {
      source: "/design-system",
      has: [{ type: "cookie", key: "__Secure-neon-auth.session_token" }],
    },
  ],
};
