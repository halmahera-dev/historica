# Architecture

## Stack

| Part            | Choice                                                                      |
| --------------- | --------------------------------------------------------------------------- |
| Monorepo        | Turborepo and Bun workspaces                                                |
| Web             | Next.js 16.5, App Router, React 19, React Compiler                          |
| Agent           | Vercel Eve (`eve`, `apps/agent`) with OpenUI Lang (`@openuidev/react-lang`) |
| UI              | `packages/ui`, shadcn components on `@ui-sdk/react`, Tailwind 4             |
| Lint and format | oxlint with `lint/saga-plugin.ts` and `@shadcn/lint`, oxfmt                 |

The Eve agent is mounted on the Next.js host through `withEve` in `apps/web/next.config.ts`. It has placeholder instructions and no tools. OpenUI is installed and not wired to a screen yet.
