<img src="assets/icon.svg" width="64" height="64" alt="">

# Historica

A history-themed entry for [Burn The Chat](https://burnthechat.com), the OpenUI buildathon. The product is not defined yet.

## Run it

You need Bun 1.3 and Node 24.

1. Run `bun install`.
2. Put `OPENROUTER_API_KEY` in `apps/web/.env.local` and `apps/agent/.env.local`.
3. Run `bun run dev`, and open `http://localhost:3000`.

Run `bun run check` before you commit. It runs the type check, oxlint, oxfmt, and the tests.

## Docs

- [Product](docs/product.md): the goal and the hackathon's constraints.
- [Architecture](docs/architecture.md): the stack.
- [Design](docs/design.md): tokens and components.
