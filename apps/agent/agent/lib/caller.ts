/** The signed-in account behind a session, or `null` for local development and Vercel calls. */
export function ownerId(
  caller: { readonly authenticator: string; readonly principalId: string } | null,
): string | null {
  return caller?.authenticator === "neon-auth" ? caller.principalId : null;
}
