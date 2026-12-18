import type { AuthFn } from "eve/channels/auth";

import { createAuthServer, extractNeonAuthCookies } from "@neon/auth/server";
import { localDev, vercelOidc } from "eve/channels/auth";
import { eveChannel } from "eve/channels/eve";

const signedIn: AuthFn = async (request) => {
  const cookies = extractNeonAuthCookies(request.headers);
  if (cookies === "") return null;

  const { data } = await createAuthServer({
    baseUrl: process.env.NEON_AUTH_BASE_URL ?? "",
    cookieSecret: process.env.NEON_AUTH_COOKIE_SECRET ?? "",
    context: () => ({
      getCookies: () => cookies,
      setCookie: () => {},
      getHeader: (name) => request.headers.get(name),
      getOrigin: () => new URL(request.url).origin,
      getFramework: () => "eve",
    }),
  }).getSession();
  if (!data?.user) return null;

  return {
    authenticator: "neon-auth",
    principalId: data.user.id,
    principalType: "user",
    attributes: {},
  };
};

export default eveChannel({
  auth: [signedIn, vercelOidc(), localDev()],
});
