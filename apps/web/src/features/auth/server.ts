import type { NeonAuth } from "@neon/auth/next/server";

import { createNeonAuth } from "@neon/auth/next/server";
import { NEON_AUTH_SESSION_COOKIE_NAME } from "@neon/auth/server";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";

import type { Account } from "@/features/auth/account";

let server: NeonAuth | undefined;

/** Neon Auth for the web app, built on first use so signed-out pages need no auth settings. */
export function neonAuth(): NeonAuth {
  server ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL ?? "",
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET ?? "" },
  });
  return server;
}

/** The person making this request, or `null` when signed out. Read once per page render. */
export const currentAccount = cache(async (): Promise<Account | null> => {
  if (!(await cookies()).has(NEON_AUTH_SESSION_COOKIE_NAME)) return null;
  const { data } = await neonAuth().getSession();
  if (!data?.user) return null;
  const { id, name, email } = data.user;
  return { id, name, email };
});

/** For the app frame, which renders signed out when the session can't be read. */
export async function accountOrSignedOut(): Promise<Account | null> {
  try {
    return await currentAccount();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Couldn't read the session.", error);
    return null;
  }
}
