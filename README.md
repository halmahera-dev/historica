<img src="assets/icon.svg" width="64" height="64" alt="">

# Historica

A history-themed entry for [Burn The Chat](https://burnthechat.com), the OpenUI buildathon. The product is not defined yet.

## Run it

You need Bun 1.3 and Node 24.

1. Run `bun install`.
2. Run `cp .env.example .env.local`. Both apps read this one file at the repository root.
3. Fill in the database and auth values with the [Neon CLI](https://neon.com/docs/reference/neon-cli). Sign in with `neon auth`, then run `neon env pull --project-id <project-id> --branch <your-branch> --file .env.local`. Use your own development branch, not `production`.
4. Add `NEON_AUTH_COOKIE_SECRET` and a model key. [`.env.example`](.env.example) says how.
5. In `apps/web`, run `bun run territories` once. It downloads the [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) border atlas (about 47 MB) and writes the simplified borders that `TerritoryMap` draws to `apps/web/public/territories/`.
6. Run `bun run dev`, and open `http://localhost:3000`.

Restart `bun run dev` after you edit `.env.local`.

Run `bun run check` before you commit. It runs the type check, oxlint, oxfmt, and the tests.

## Deploy

One Vercel project runs both apps as the services in [`vercel.json`](vercel.json). `historica-eve` answers `/eve/v1/*`, and `historica-web` answers everything else.

Set it up once:

1. At the repository root, run `bunx vercel@latest link`. Keep the project's root directory set to the repository root.
2. In the Vercel project, set `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` and `META_API_KEY`. `DAILY_QUESTION_LIMIT` is optional and defaults to 50 questions per account per day.
3. In `apps/web`, run `DATABASE_URL_UNPOOLED='<production URL>' bun run db:migrate`.
4. In Neon Auth, add your own Google OAuth client, and add the app's domain to the trusted domains.

Then run `bun run deploy` at the repository root to ship to production.

To run both services behind Vercel's routing on your machine, use `bunx vercel@latest dev --local`.

## Credits

Historical borders come from [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) by the Seshat Global History Databank, under [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). Historica simplifies the shapes and rounds their coordinates. Icons are from [Hugeicons](https://hugeicons.com) free set.

## Docs

- [Product](docs/product.md): the goal and the hackathon's constraints.
- [Architecture](docs/architecture.md): the stack.
- [Design](docs/design.md): tokens and components.
