# AGENTS.md

A change is done when `bun run check` passes.

Do not add `Co-Authored-By` trailers to commit messages.

When a code change makes `README.md` wrong or incomplete, remind the user to update it and name the stale sections.

Read `docs/product.md` before you change behavior, and update it in the same change. Read `docs/design.md` before you change UI. Read `docs/architecture.md` before you change the stack.

Build components in `packages/ui` on `@ui-sdk/react`. Never import `@base-ui/react` or `@radix-ui/*`. The ui-sdk docs are in `node_modules/@ui-sdk/react/docs/llms.txt`.

This is Next.js 16.5. Read the guide in `node_modules/next/dist/docs/` before you write Next.js code. Default to Server Components, and add `"use client"` only for state, effects, events or browser APIs. Pages in `apps/web/src/app` stay thin and compose `features/<domain>/`.

Before you change what loads in the browser, run the `next-bundle-optimizer` skill in `.agents/skills/`.
