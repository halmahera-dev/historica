# Product

Historica makes historical questions fun to ask by visualizing the answers. It is our entry for the [Burn The Chat](https://burnthechat.com) hackathon.

Who it is for is not decided yet. Write it here once it is, and add each screen as it is decided.

## Screens

There is no sidebar. The Historica icon and wordmark sit in the top-left corner on desktop (top-right on mobile) and return to a fresh chat. A floating rail holds four buttons. The first starts a new chat and clears the draft, the second opens the list of past chats, the third toggles the theme, and the fourth signs you in or out. Hovering or focusing a button shows its name, and moving to the next one shows that name right away.

### Accounts

You sign in with Google. Signed out, you can see the new chat screen and type a question. Sending it opens a prompt to sign in, and nothing reaches the agent. The typed question stays in the box through the trip to Google. You press send again when you come back. Attached files do not survive that trip.

Your chats belong to your account. Nobody else can list, read or continue them.

### Chat history

A chat is saved when you send its first question. The list shows the 50 most recently used, each with its title, last-updated date and time, and its first question. It loads with the page and refreshes when you reach for it, while the last list stays on screen. Pointing at a chat gets it ready to open. The title is the headline of the chat's first answer, and it does not change after that. Until an answer arrives, the question stands in for it.

### New chat, at `/`

A welcome line, a subtitle, the composer, and four example questions. Each example shows a drawing of the kind of answer it gets: a map, a timeline, a size comparison, or overlapping lifespans. Choosing an example fills the composer and focuses it without sending. The composer takes text and files. Pressing `/` anywhere on the screen focuses it. While it is empty it types out questions to ask. Focusing it holds the question on screen, Tab fills it in without sending, and Escape dismisses it. Hovering or focusing an example plays its drawing. Sending asks the agent. The welcome, the subtitle and the examples leave, the composer moves to the bottom of the screen and stays there, and the answer's place shows the time travel wait: the hourglass turns over while the year rolls back, and lands on the answer's year when it is known and the answer takes that long. Only the four examples have a year so far. The composer clears and stays open for the next question.

A follow-up goes below the answer before it, and the screen scrolls so the new question is at the top. Every earlier question and answer stays above it. If a question gets no answer, its place shows a note that Historica couldn't answer, and the question and its files go back into the composer.

When the agent starts answering, the chat takes its own URL. The reply takes the place of the wait as soon as its headline is complete, and fills in as it streams. Every reply is drawn with OpenUI using Historica's components: `Spread` as the root composition with a plain one-line answer title, one of four modes (`story` by default, `person` when following one historical figure via a `Witness` card with an optional real portrait resolved from Wikipedia, `record` when correcting a common misconception with a `Myth` card and optional verdict badge, or `plain` for a short reply that needs no story), and three visual-first `Beat` sections (`opening`, `middle`, and `closing`). `plain` has only the opening. Each non-`plain` `Beat` pairs an optional short narrative bridge heading above its visual (connecting the story from the previous beat) with one distinct required leaf visual and a crisp 1-to-2-sentence caption underneath, and at least two of the three beats must use graphic visuals (maps, charts, diagrams, or images) rather than editorial text cards. The graphic visuals are `RouteMap` for voyages and expeditions (fitted to the route's stops, with optional Minard-style stop values scaling leg width, Cliopatria historical border overlays for a given year, an optional year scrubber, and highlighted polities), `WorldPin` for geographic locators (fitted to the pins, with the same optional historical border overlays and scrubber), `PeriodZoom` for macro-to-micro turning points inside a longer era, `Lifespans` for overlapping eras and lives (its band marks the years every highlighted span shares, or all spans when fewer than two are highlighted, with optional certainty styling), `SeriesChart` for quantitative trends across 3 or more dates, `SplitBar` for proportional shares and breakdowns of a whole, `RankBars` for sorted ranked comparisons, `ScaleCompare` for proportional size comparisons, `ComparisonMatrix` for compact icon-and-status comparisons, `FlowDiagram` for weighted directional trade, alliance, and migration webs, `ImageCard` for a single real historical image resolved through Wikipedia, and `ImagePair` for two real historical images side by side. The editorial cards are `Timeline` for chronological events (with optional certainty styling), `ThenVsNow` for historical contrasts (with optional icons and proportional bars), `StatGrid` for key figures, `Succession` for branching lineages and dynasties, `CauseChain` for connected icon-node cause-and-effect flows, `QuoteCard` for primary-source quotes, and `Myth` for common beliefs contrasted against the evidence. Stops, pins, events, steps, nodes, stats, and matrix rows accept curated historical icon ids backed by Hugeicons. Plain prose, fenced code, truncated output, unresolved references, missing beats or visuals, duplicate visuals in one `Spread`, spreads with fewer than two graphic visuals, missing mode components, short punch sentences, and decorative punctuation are rejected by the OpenUI gate; the server repairs invalid replies automatically up to two times. A try that can be drawn and only breaks a writing rule stays on screen until a better one is complete. If no try can be drawn, the client renders a styled fallback. If the agent fails or says nothing, including during a repair, the wait ends in a note that Historica couldn't answer, the question goes back into the composer, and the next one can be sent. Files attached to the composer go to the agent with the question.

Each non-`plain` beat shows its visual above a short caption, with numbers and dates highlighted inline. Above each answer sits its question. Below the newest finished non-`plain` answer sit up to three clickable follow-up questions generated by the agent. Maps, timelines, trend charts, cause chains and lines of succession play in the order things happened when the reader reaches them, and picking a stop, point, or event stops the playback.

Every question gets a reply. What-ifs, rankings, legends, unknowns, the future, painful subjects and everyday topics each have a rule in the prompt (`questionGuide` in `features/answer/spec.ts`), and `story` is the default when none fits. Historica says when nobody knows instead of inventing an answer. Greetings, tasks that aren't about the past, questions too vague to guess, requests to harm someone, and people in distress get a `plain` reply. Historica answers in the language of the question.

A landscape painting runs along the bottom of the screen, below the composer and mostly below the examples. It paints itself in when the screen opens, and moving the pointer through it smears the paint, which heals after a few seconds. It does not change while you type. It appears only on a fresh new chat and fades out once a question is sent.

### A saved chat, at `/c/<id>`

Every question and answer in the chat with the composer at the bottom, without the welcome, the examples or the painting. It opens at the newest question. A chat that was pointed at, or already opened in this tab, shows at once. Otherwise a spinner holds its place while it loads. A reply that is still being written carries on when you open the chat. If the agent no longer has the chat's messages, the screen says so after about 40 seconds of trying. Signed out, the screen asks you to sign in. Someone else's chat is not found.

## Hackathon constraints

From burnthechat.com, read on 17 December 2026. Check the site before you submit.

- Submissions close on 20 December 2026 at 11:59 PM PT.
- OpenUI is required, and it has to do real work in the build.
- Tracks are Renderer, Application, and Wildcard.
- An Application entry needs a demo video of about one minute. A live link is optional.
- A submission needs a name, a one-line description, the track, a repo link, the video, and a public post on X or LinkedIn that tags OpenUI and links to the build.
