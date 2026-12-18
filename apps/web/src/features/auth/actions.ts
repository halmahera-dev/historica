"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { neonAuth } from "@/features/auth/server";

/**
 * Sends the person to Google and brings them back to the new chat screen. Returns what to tell them
 * when the trip can't start.
 */
export async function signInWithGoogle(): Promise<string | null> {
  const home = `${(await headers()).get("origin") ?? ""}/`;
  const { data, error } = await neonAuth().signIn.social({
    provider: "google",
    callbackURL: home,
    errorCallbackURL: home,
  });
  if (data?.url) redirect(data.url);
  console.error("Google sign-in couldn't start.", error);
  return "Google sign-in couldn't start. Try again in a moment.";
}

/** Ends the session and opens a new chat. */
export async function signOut(): Promise<void> {
  await neonAuth().signOut();
  redirect("/");
}
