<img src="assets/icon.svg" width="64" height="64" alt="">

# Historica

A history-themed entry for [Burn The Chat](https://burnthechat.com), the OpenUI buildathon. The product is not defined yet.

## Run it

You need Bun 1.3 and Node 24.

1. Run `bun install`.
2. Put `OPENROUTER_API_KEY` in `apps/web/.env.local` and `apps/agent/.env.local`.
3. Run `bun run dev`, and open `http://localhost:3000`.

Run `bun run check` before you commit. It runs the type check, oxlint, oxfmt, and the tests.

## Deploy

One Vercel project runs both apps as the services in [`vercel.json`](vercel.json). `historica-eve` answers `/eve/v1/*`, and `historica-web` answers everything else.

Set it up once:

1. At the repository root, run `bunx vercel@latest link`. Keep the project's root directory set to the repository root.
2. In the Vercel project, set `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` and `OPENROUTER_API_KEY`.
3. In `apps/web`, run `DATABASE_URL_UNPOOLED='<production URL>' bun run db:migrate`.
4. In Neon Auth, add your own Google OAuth client, and add the app's domain to the trusted domains.

Then run `bun run deploy` at the repository root to ship to production.

To run both services behind Vercel's routing on your machine, use `bunx vercel@latest dev --local`.

## Docs

- [Product](docs/product.md): the goal and the hackathon's constraints.
- [Architecture](docs/architecture.md): the stack.
- [Design](docs/design.md): tokens and components.
