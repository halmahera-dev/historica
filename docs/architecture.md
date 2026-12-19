# Architecture

## Stack

| Part            | Choice                                                                                                    |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| Monorepo        | Turborepo and Bun workspaces                                                                              |
| Web             | Next.js 16.5, App Router, React 19, React Compiler                                                        |
| Agent           | Vercel Eve (`eve`, `apps/agent`) with OpenUI Lang (`@openuidev/react-lang`)                               |
| Accounts        | Neon Auth (managed Better Auth) with Google sign-in                                                       |
| Database        | Neon Postgres through `pg` (`packages/db`, `@workspace/db`)                                               |
| Answer contract | `packages/answer` (`@workspace/answer`), shared by web and agent                                          |
| UI              | `packages/ui`, shadcn components on `@ui-sdk/react`, Tailwind 4                                           |
| Maps            | MapLibre GL (custom vintage atlas styles on OpenFreeMap + Cliopatria CC-BY 4.0 borders) with SVG fallback |
| Lint and format | oxlint with `lint/saga-plugin.ts` and `@shadcn/lint`, oxfmt                                               |

The Eve agent is mounted on the Next.js host through `withEve` in `apps/web/next.config.ts`, and the browser talks to it with `useEveAgent` from `eve/react`. It has no tools: `defaultTools: false` in `agent.ts` turns off the ones eve adds, which the model called without need before answering.

OpenUI is wired end to end with 22 historical answer components: `Spread` (root layout with `title`, `mode`, `opening`, `middle`, `closing`, optional `era`, optional `witness`, and optional `followUps`), `Beat` (caption, optional leaf visual, and optional short narrative `heading`), `Witness` (person profile, optional `imageQuery` portrait, and journal line), and 19 leaf visuals split into two tiers via `visualTier` in `packages/answer/src/spec.ts`: graphic (`RouteMap`, `WorldPin`, `PeriodZoom`, `Lifespans`, `SeriesChart`, `SplitBar`, `RankBars`, `ScaleCompare`, `ComparisonMatrix`, `FlowDiagram`, `ImageCard`, `ImagePair`) and editorial (`Timeline`, `ThenVsNow`, `StatGrid`, `Succession`, `CauseChain`, `QuoteCard`, `Myth`). `packages/answer/src/icons.ts` holds the 48 curated `HistoricalIconId` values mapped to explicit named `@hugeicons/core-free-icons` imports in `apps/web/src/features/answer/components/icon-map.tsx`. `scripts/build-historical-borders.ts` preprocesses Cliopatria (Seshat Global History Databank, CC-BY 4.0) into 26 simplified GeoJSON snapshots under `apps/web/public/maps/` (`3000 BC` to `1960`) plus `index.json`, selected with `packages/answer/src/borders.ts` and fetched lazily only when a map with `year` enters view. `apps/web/src/app/api/image/route.ts` resolves `ImageCard`, `ImagePair`, and `Witness` portrait queries to verified HTTPS Wikimedia raster images via Wikipedia (`image-lookup.ts`) so the agent never has to guess image URLs. `packages/answer/src/spec.ts` holds the component registry (`componentMetadata`, `visualTierByName`) and builds `serverSpecLibrary`. `packages/answer/src/examples.ts` holds the three approved example programs used by both the agent prompt and the design system showcase. `apps/agent/agent/prompt.ts` holds the persona, routing decision tree, icon list, and `buildSystemPrompt`, imported by `apps/agent/agent/instructions.ts`. `apps/web/src/features/answer/library.tsx` binds each entry in `componentMetadata` to its React view under `apps/web/src/features/answer/components/`, making root slots optional in the client renderer so beats stream progressively while `apps/web/src/features/chat/starter.tsx` lazy-loads `conversation.tsx` to keep OpenUI off the initial `/` bundle.

Every completed reply is gated against `serverSpecLibrary` via `validateOpenUI` in `packages/answer/src/program.ts`, which checks OpenUI syntax, the three `Beat` slots (one in `plain` mode), at least two graphic visuals (and at most one editorial card) in non-`plain` mode, digits in `opening`, 1-to-2-sentence counts with sentences over 3 words, plain punctuation, and mode requirements (`Witness` for `person`, closing `Myth` for `record`):

- On the server, `apps/agent/agent/hooks/openui-repair.ts` inspects `turn.settled` replies and calls `ctx.continue()` with parser errors up to two attempts (tracked with `defineState`), emitting `openui-repair` session data so `starter.tsx` keeps the chat busy until the repaired reply arrives. eve records the repair instruction as a user message, so `toExchanges` in `features/chat/transcript.ts` leaves it out and gives its reply to the question before it.
- On the client, `apps/web/src/features/chat/conversation.tsx` skips validation while streaming and gates completed replies through `validateOpenUI`. It shows the newest `drawable` reply to each question, including one whose writing breaks a rule after the repairs run out. Otherwise it shows a fixed `Alert` fallback instead of raw prose.
- `bun run eval` in `apps/agent` asks the real model 33 kinds of question from `evals/questions.eval.ts`. It fails if a first reply can't be drawn or uses `plain` mode wrongly, and records broken writing rules without failing. It spends model credits, so it is not part of `bun run check`.

## Deployment

`vercel.json` deploys one Vercel project with two services on one domain: `historica-web` (`apps/web`) and `historica-eve` (`apps/agent`). It declares Next.js's default `images` settings at the top level and rewrites `/_next/image` to `/_vercel/image`, because Vercel's `services` builder does not hoist image optimization config from a non-root Next.js service. `/eve/v1/*` is rewritten to `historica-eve`, and every path except `/_next/image` and `/_vercel/*` is rewritten to `historica-web`. Both are public, because the browser calls the agent itself. Neither service calls the other over HTTP, so there are no service bindings. Functions run in Singapore (`sin1`), next to the Neon database and auth server. `withEve` adds no rewrites on Vercel and still mounts the agent for `bun run dev`.

`vercel dev --local` runs both services behind the same rewrites and needs Vercel CLI 59.16.0 or newer. The Vercel project's root directory is the repository root, and its environment variables reach both services. Deploy from there with `bun run deploy`, never from `apps/agent`. `.vercelignore` keeps local env files and eve session data out of that upload.

## Accounts and saved chats

eve stores each conversation and serves it only to the caller who created it. Postgres stores accounts and the list of chats, never messages.

- Neon Auth runs the sign-in server and keeps users and sessions in the `neon_auth` schema. The app has no auth API route. `features/auth/server.ts` reads the session, and server actions sign in and out.
- `apps/web/src/proxy.ts` finishes the Google redirect and refreshes the session cookie before a signed-in page renders. It does not run for signed-out visitors.
- `apps/agent/agent/channels/eve.ts` asks Neon Auth who the session cookie belongs to and makes that the eve caller. After it come `vercelOidc()` and `localDev()`. `localDev()` admits anonymous calls in `eve dev` only, so the signed-out rule is enforced by the server in production and by the client in development.
- `apps/agent/agent/hooks/chat-history.ts` is the only writer of the `chat` table through `@workspace/db/chat` (`packages/db/src/chat.ts`). It saves the row when a turn starts, and sets the title from the first valid answer's `Spread` headline, with no extra model call.
- The browser reads the list from `GET /api/chats`, and reopens a chat by resuming its eve session. The list is a Route Handler because Server Actions run one at a time.
- Pointing at a chat prefetches its page, its messages and the code that draws them (`history-rail.tsx`). `features/chat/transcript-cache.ts` keeps messages in the tab's memory only, under the account that read them, and the session still resumes to pick up anything newer.
- Typing the first character prewarms the eve session, so sending doesn't wait for it to be created.
- Sessions never time out and keep their run data (`limits.sessionTimeoutMs: false` and `experimental.workflow.retention: "default"` in `agent.ts`). A chat whose eve data is gone cannot be rebuilt from the database. On Vercel, a session belongs to the deployment that started it, so deleting that deployment loses its chats.
- A new chat takes its `/c/<id>` address when the reply starts, after the row is written.

`agent.ts` picks the model from the environment, first match wins: `SAGA_MODEL`, then Claude Sonnet 4.5 with `ANTHROPIC_API_KEY`, then Muse Ember 1.1 with `META_API_KEY`, then Gemini 3.5 Flash-Lite with `GOOGLE_GENERATIVE_AI_API_KEY`, then DeepSeek V4.1 Flash through OpenRouter with `OPENROUTER_API_KEY`, and otherwise that DeepSeek model by its gateway id. Muse runs at `minimal` reasoning, because it always reasons and defaults to its highest effort, which delays the first word.

`neon.ts` declares what each Neon branch has, and `neon deploy` applies it. Local variables live in one file, `.env.local` at the repository root, which each app's scripts load with `bun --env-file`, because Next.js and eve only read env files from their own app folder. Don't add an env file under `apps/`, and restart `bun run dev` after an edit. A missing file is ignored, so Vercel builds use the project's variables. Both apps need `DATABASE_URL` (pooled), `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET`. The secret is any random string of 32 characters or more. The web app also takes `DATABASE_URL_UNPOOLED` for `bun run db:migrate`, which creates the `chat` table and is safe to run again.

Google is the only way in. Email and password sign-in is turned off in each branch's Neon Auth settings, because Neon enables it by default and it would let anyone make an account without Google. Development uses Neon's shared Google keys. Production needs its own Google OAuth client, set in Neon Auth, and the app's origin in Neon Auth's trusted domains.

`eve start` keeps session data in `apps/agent/.eve/.workflow-data`, so a self-hosted deployment has to persist that directory.
