# Design

This page is the reference for how Historica looks. The values match `packages/ui/src/styles/globals.css`. When a token there changes, update this page in the same change.

The system pairs quiet neutral surfaces with a solid rose brand color (`oklch(64.5% 0.246 16.439)`) without gradients.

## Character

- Near-black in dark, warm cream (`#fbf9ef`) in light, with surfaces separated by fill and a soft diffuse shadow, and 1px dividers inside cards. Color carries meaning, not decoration.
- One rose accent marks state, focus, and the hero action as a solid pill, with no gradients.
- Every one-line control is a pill. Cards, dialogs, and panels have 16px corners (popovers 24px, composer 26px).
- A panel sits one step above the page with a fill step, `surface-lit` across its top half, and a soft diffuse shadow (`shadow-card`). Floating layers cast a deeper shadow (`shadow-md`).
- Hover changes color, and an interactive card also deepens its shadow. Nothing moves or bounces. Controls shrink to 0.97 on press.

Dark is the source scheme, and the app opens in dark.

The living version of this page is `/design-system`, built in `apps/web/src/features/design-system` from the real tokens and components. When you add a component or a variant, show it there in the same change.

## Components are built on ui-sdk

Every component in `packages/ui/src/components` is built on `@ui-sdk/react`. Do not import `@base-ui/react` or any `@radix-ui/*` package. The shadcn CLI adds components written for Base UI, so port each new one to the matching `@ui-sdk/react/<name>` entry before you commit it. The ui-sdk docs ship in `node_modules/@ui-sdk/react/docs/llms.txt`.

## Color

### Source colors

| Token                | Light                        | Dark                         | Use                     |
| -------------------- | ---------------------------- | ---------------------------- | ----------------------- |
| `--background`       | `#fbf9ef`                    | `#08090a`                    | Page                    |
| `--card`             | `#ffffff`                    | `#141517`                    | Panel, popover, sidebar |
| `--foreground`       | `#26251e`                    | `#f7f8f8`                    | Ink                     |
| `--muted-foreground` | `#6b675d`                    | `#8a8f98`                    | Meta and help text      |
| `--brand`            | `oklch(64.5% 0.246 16.439)`  | same                         | Rose brand accent       |
| `--brand-foreground` | `#ffffff`                    | same                         | Text on a rose fill     |
| `--brand-text`       | `oklch(51.4% 0.222 16.935)`  | `oklch(71.2% 0.194 13.428)`  | Small rose text         |
| `--destructive`      | `oklch(66.6% 0.179 58.318)`  | same                         | Errors and urgency      |
| `--chart-1`          | `--brand`                    | same                         | Series 1, rose          |
| `--chart-2`          | `#5e6ad2`                    | `#7480e0`                    | Series 2, indigo        |
| `--chart-3`          | `#c98500`                    | `#f2c94c`                    | Series 3, amber         |
| `--chart-4`          | `oklch(59.6% 0.145 163.225)` | `oklch(76.5% 0.177 163.223)` | Series 4, emerald       |
| `--chart-5`          | `#2a8fd0`                    | `#6cb8f0`                    | Series 5, sky           |

### Derived roles

| Role               | Value                                   |
| ------------------ | --------------------------------------- |
| `--surface-raised` | `color-mix(card 93%, foreground)`       |
| `--primary`        | `color-mix(foreground 92%, background)` |
| `--accent`         | ink at 6%, the hover wash               |
| `--border`         | ink at 8%, the hairline                 |
| `--input`          | ink at 12%                              |
| `--ring`           | `--brand`                               |

Tailwind classes: `bg-brand`, `text-brand-text`, `bg-surface-raised`, and `text-faint-foreground`.

### Tint ladders

Use only these steps.

- Ink: 6% wash, 8% hairline, 12% fill.
- Rose: 8% wash, 12% tint, 24% ring, 48% border.
- Focus is a 3px rose ring at 40%. Invalid is a red ring at 20%.

### Rules

- Rose marks state, focus, links, small highlights, and the solid hero action. Do not fill a large area with it, and do not use brand gradients.
- Standard primary actions use the ink pill (`default`).
- Red (`--destructive`) is for errors and urgency only. Because rose and red sit near each other, a red element always carries a word or an icon, never color alone.
- Small rose text uses `--brand-text`, which passes 4.5:1 on the page. White on `--brand` is for pill labels at 14px (`text-sm`) and up.

## Typography

Inter for everything. There is no monospace face, and `code`, `kbd` and `pre` render in Inter too. Sizes follow the Tailwind / shadcn scale (`text-sm` is 14px, body defaults to 16px). The display style uses 620, headlines and titles use 520, controls use 500.

| Style    | Weight | Size and line height | Tracking | Use                                  |
| -------- | ------ | -------------------- | -------- | ------------------------------------ |
| Display  | 620    | 36 to 56px, 1.08     | −0.045em | Hero headline, one per screen        |
| Headline | 520    | 32 to 48px, 1.05     | −0.036em | Error page heading                   |
| Title    | 520    | 20px, 1.3            | −0.024em | Card, dialog, and popover titles     |
| Lead     | 400    | 18 to 22px, 1.4      | −0.02em  | The line under a display or headline |
| Body     | 400    | 16px (`text-base`)   | −0.014em | Default page text                    |
| UI / Sm  | 500    | 14px (`text-sm`)     | −0.01em  | Buttons, tabs, sidebar rows          |
| Caption  | 400    | 14px, 1.5            | −0.01em  | Field help text and panel notes      |
| Small    | 400    | 12px (`text-xs`)     | −0.004em | Summaries, quotes, source links      |
| Badge    | 500    | 12px (`text-xs`)     | −0.004em | Badges                               |
| Label    | 400    | 11px, uppercase      | +0.04em  | Status label, filter group labels    |
| Data     | 400    | 12px, `tabular-nums` | 0        | Dates, citations, chart values       |

The root layout loads Inter with `next/font/local`, from the Latin subset in the `inter-ui` npm package (rsms's own build). Its optical size follows the font size. The Google Fonts build is not used, because it may leave out the character variants.

`font-sans` sets five of Inter's OpenType features: `cv05` (tailed `l`), `cv13` (compact `t`), `cv09` (flat-top `3`), `ss01` (open digits) and `ss07` (square punctuation). Capital `I` keeps Inter's default.

Never set a heading in uppercase.

### Rendered markdown

`packages/ui/src/styles/typeset.css` is [shadcn/typeset](https://ui.shadcn.com/docs/typeset), copied unchanged. A container with `typeset typeset-chat` styles the headings, lists, tables and code inside it. `typeset-chat` sets 15px type, 1.75 leading and 1.25em flow in Inter, with headings at 520. Your messages and `Reply` use it through `TypesetText`, which renders markdown and drops links and images. Add `not-typeset` to leave an embedded component alone.

## Shape

| Step  | Radius | Use                                    |
| ----- | ------ | -------------------------------------- |
| Chip  | 4px    | Request pills, keyboard hints          |
| Row   | 6px    | Menu rows, list rows                   |
| Inner | 8px    | Icon tiles, nested blocks              |
| Panel | 16px   | Cards, dialogs, panels                 |
| Pill  | full   | Buttons, badges, inputs, selects, tabs |

An inner corner is the outer corner minus the padding between them.

## Elevation

| Surface  | Look                                                            |
| -------- | --------------------------------------------------------------- |
| Page     | `--background`                                                  |
| Panel    | `--card`, `surface-lit`, and `shadow-card` (`0 4px 35px -10px`) |
| Raised   | `--surface-raised` with an inset hairline                       |
| Floating | `--card` with `shadow-md` (`0 8px 40px -8px`)                   |
| Glass    | `glass`, the page at 82% with a 20px blur                       |

## Motion

- Hover: color only at 160ms. An interactive card changes color and shadow at 150ms.
- Enter: `blur-in` (700ms with an 8px blur and 8px rise, staggered by 70ms via `stagger-0..4`) on hero and spread entries, plus `rise-in` (240ms) for compact controls.
- Drawings: `wipe-in` reveals an illustration left to right once (600ms after a 200ms delay, staggered by 70ms). It holds still under reduced motion.
- Answer visuals: `route-draw` traces one leg of a voyage (600ms `ease-in-out`, or two linear 300ms halves across the dateline), `bar-wipe` reveals chronological spans left to right (420ms `ease-out`, staggered 55ms), `grow-up` scales scale-comparison silhouettes from `scaleY(0.15)` at their baseline (420ms `ease-out`, staggered 60ms), `thread-draw` extends the story-mode spine segment down as each beat arrives (600ms `ease-out`), `track-fill` moves a timeline's filled track (400ms `ease-in-out`), `story-step` fades in one link of a chain with a 6px rise (300ms `ease-out`), `myth-strike` draws a `clip-path` line across a `Myth` belief (260ms `ease-out`), and `myth-record` settles the evidence in below (240ms `ease-out` after 140ms) once when the beat enters view. All hold still or show static state under reduced motion. `Lifespans` and `Timeline` communicate date certainty (`exact`, `approx`, `disputed`) with solid fills vs faded gradients or dashed outlines.
- Story order: a visual waits until it is in the reading area, then plays once. `RouteMap` draws a leg, then lights its stop (600ms each), scaling stroke width when stops include a numeric `value`. `Timeline` and `PeriodZoom` move one event every 900ms. `SeriesChart` advances one data point every 450ms. `CauseChain` and `Succession` add a link every 600ms. Picking a stop, point, node, or event ends playback. Under reduced motion `useView` and `usePlayback` show the final step at once. `usePlayback` in `features/answer/components/playback.ts` runs all of them.
- Detail pattern: interactive answer leaves (`RouteMap`, `WorldPin`, `TerritoryMap`, `Lifespans`, `SeriesChart`, `Pictogram`, `ScaleCompare`, `SplitBar`, `RankBars`, `FlowDiagram`, `Succession`) share `DetailBar` below the drawing to show the selected item's name, date or value, and note. `SeriesChart`, `SplitBar`, `RankBars`, and `Lifespans` render with shadcn `ChartContainer` and Recharts (`SeriesAreaChart`, `ProportionalBarChart`, `RankBarChart`, and `SpanRangeChart` in `packages/ui/src/components/historical-charts.tsx`) for native tooltips, responsive axes, and theme tokens. `ComparisonMatrix` renders a compact icon-and-status table, and `FlowDiagram` renders a directional SVG node-link graph with weighted curved arcs. Curated historical icons come from static named imports of `@hugeicons/core-free-icons` via `apps/web/src/features/answer/components/icon-map.tsx`. `Pictogram` repeats one 18px icon per unit with a clipped part icon for the remainder. `ImageCard` and `ImagePair` frame real Wikimedia raster images in `rounded-3xl bg-accent` containers with a skeleton while resolving through `/api/image`, their real proportions reserved while they download, `object-contain` for portraits so faces stay uncropped, and a quiet Wikipedia source link.
- Answer modes: an answer is one column, `max-w-xl`, at every screen size, with generous top breathing room (`pt-14 md:pt-20`) and its question shown above as a right-aligned `bg-accent` pill (`rounded-3xl`). Answers stack in one column, 64px apart. Every non-`plain` `Beat` is visual-first: an optional short sentence-case narrative bridge heading sits above the visual to connect concepts across beats, and a quieter `text-sm text-muted-foreground` caption sits underneath with numbers and dates highlighted in `tabular-nums`, so the eye moves through the story from heading to visual to detail. Don't put text beside a visual. `story` connects beats with a left thread, `person` puts a `Witness` journal card with a monogram or portrait under the title and highlights their name in the captions, and `record` separates beats with 1px hairlines leading to the closing `Myth` (with an optional verdict badge). `plain` is a title and one short `text-base` reply. Below non-`plain` answers, up to three agent-generated follow-up suggestions (on the newest answer only) render as staggered `pressable` `bg-surface-raised` pills under an `Ask next` label. `RouteMap`, `WorldPin`, and `TerritoryMap` render with MapLibre GL on CARTO Positron (light) and Dark Matter (dark) tiles restyled as a vintage sheet (`map-style.ts`): parchment land (`#efe4c9` light, `#29231a` dark), a pale sea, ink coasts and rivers, no labels, roads, or modern borders, and a paper grain with burnt edges over the canvas. Routes and the lead realm use oxblood ink (`#9f1239` light, `#fb7185` dark); other realms use indigo, ochre, and olive inks at 22% fill, 42% when selected. Markers are rose dots, or round badges when the stop or pin has an icon. Maps keep compact attribution, `@hugeicons/react` zoom/reset pills, and the SVG world in `world-svg.tsx` as a fallback when WebGL is unavailable. A map starts only when it is within one screen of view, with the SVG world in its place until then.
- Send: the first question moves the screen in one view transition (React's `ViewTransition`, styled by the `::view-transition-*` rules in `globals.css`). The welcome and examples fade out in 140ms and the painting in 240ms, both starting on the keypress, while the composer travels to the bottom in 420ms `ease-drawer`. The answer's place fades in as the composer settles. Under reduced motion the composer jumps and the rest only fades. Browsers without view transitions change at once. A follow-up scrolls its question to the top smoothly, or at once under reduced motion, and `min-h-turn` gives it the room to get there.
- Example drawings: each starter card's drawing plays once on hover or keyboard focus (`animate-sail`, `animate-scrub`, `animate-grow`, `animate-slide` and their helpers). At rest the drawing is complete, and under reduced motion it stays that way.
- Time travel: while Historica works on an answer, `TimeTravel` turns the hourglass over and rolls the year back to the answer's year in 2.4s. The answer replaces it as soon as the headline arrives, even midway. It never shows a year it was not given. Under reduced motion it skips to the end.
- Press: scale to 0.97 (`pressable`).
- Theme switch: the sun and moon trade places in one spot with a quarter turn, a scale from 0.6 and a 2px blur, 240ms in and 160ms out (`theme-icon-light`, `theme-icon-dark`). Under reduced motion they only crossfade. These are the only transitions that run while the theme changes.
- Every animation has a `prefers-reduced-motion` fallback that fades or holds still.

## Components

### Button

| Variant       | Use                                         | Look                               |
| ------------- | ------------------------------------------- | ---------------------------------- |
| `default`     | The main action                             | Ink pill with a sheen              |
| `brand`       | One solid hero or confirm action per screen | Rose pill with a sheen             |
| `secondary`   | The second action                           | Raised fill, sheen, inset hairline |
| `outline`     | A quiet action over a surface               | Hairline, ink wash on hover        |
| `ghost`       | Toolbar and nav actions                     | Muted text, ink wash on hover      |
| `destructive` | Delete                                      | Red pill with a sheen              |
| `link`        | Inline links                                | Muted text                         |

Sizes are `xs` 24px, `sm` 28px, `default` 32px, and `lg` 44px, with matching `icon` sizes. A button may have one leading icon that names the action. Never add a trailing arrow.

### Badge

A 20px pill in 12px type. `brand` is a rose tint with a 24% inset ring, for good status. `destructive` is a red tint, for urgency. `count` is a solid red number.

### Fields

Inputs and selects are filled pills with no border, ink at 6%. Focus shows the rose ring. Invalid shows a red border and a red ring at 20%. A textarea has 8px corners.

### Composer

`Composer` in `packages/ui/src/components/composer.tsx` is the chat input. It opens one line tall with the attach button and a rose send button on the right, and grows to 192px before it scrolls. Enter sends and Shift+Enter adds a line. Send is disabled until there is text or a file. Attached files show as pills above the text. The corner is fixed at 26px, so it reads as a pill at one line and keeps its shape as it grows. Given `suggestions`, an empty composer types each one out behind a rose caret. Focus holds the current one and shows a `Tab` hint: Tab fills it in without sending, and Escape dismisses it. Under reduced motion the first one shows without typing.

### Chat screen

The new chat screen centers the welcome, the composer and the examples. Once a question is sent, only the answer and the composer remain: the composer is stuck to the bottom of the screen on `--background`, above the phone's home indicator (`pb-safe-4`), and the answer fades out under a 32px page-color edge above it (`dock-fade`). A saved chat opens in this layout. While its page loads, `ChatOpening` shows a spinner and a skeleton in the composer's place.

The Google sign-in button leads with Google's four-color "G" (`apps/web/public/google.svg`). Do not recolor it. While the trip to Google starts, a spinner takes the logo's place.

### Rail and popover

`Rail` and `RailButton` in `packages/ui/src/components/rail.tsx` are the app's only navigation: a floating pill of 44px icon buttons on `--card` with `shadow-md` and no outer hairline. It sits at the middle of the left edge, and turns horizontal at the top left below `md`. Its buttons are new chat, chat history, theme, and account. A button whose popover is open takes the ink wash. Tooltips are inverted, `--foreground` behind `--background` text, so they are light in dark and dark in light. Every `RailButton` takes a `tooltip`, which is also its accessible name, and an optional `shortcut` to show. It opens beside the rail (below it on mobile) after 500ms. While one is open, or closed less than 400ms ago, the next opens at once with no animation. It stays closed while the button's popover is open.

`Popover` in `packages/ui/src/components/popover.tsx` is a 288px floating panel with 24px corners and `shadow-md`, softer than a card to match the rail. It scales from 0.95 at its trigger in 200ms and leaves in 150ms. The chat history list keeps its `Chats` title pinned, caps the scrollable area at `max-h-80`, and shows a bottom fade plus centered circular down-arrow scroll cue while more chats sit below.

### Segmented

`Segmented` and `SegmentedItem` in `packages/ui/src/components/segmented.tsx`, built on `@ui-sdk/react/radio`. A pill track at ink 6% holds pill options. The checked option takes the card fill and `shadow-card`. Use it for a choice of two to four short answers.

### Cards and panels

`bg-card surface-lit rounded-4xl shadow-card`, where `shadow-card` is `0 4px 35px -10px` (`rgb(0 0 0 / 0.1)` in light, `rgb(0 0 0 / 0.5)` in dark) with no outer hairline. On hover, a card whose content is a live asset deepens to `shadow-md` and mixes 4% ink into its fill, which is a bit darker in light and a bit lighter in dark. It gets no outline.

### Backdrop

The new chat screen has a painting along its bottom edge. It paints itself in with brush strokes once, and the pointer smears it like wet paint. Its dry-brush top edge is measured from the bottom of the element marked `data-horizon-anchor`, so it begins near the bottom of the example cards and stays clear of the composer and the rail. It shows at 85% in light and at 42%, slightly desaturated, in dark. The WebGL renderer is in `features/chat/wet-paint.ts` and loads after the page does. Under reduced motion, or without WebGL, `backdrop-horizon` shows the painting still, 42% of the viewport tall and dissolving upward into `--background`. Both are off under reduced transparency and increased contrast. `above-horizon` lifts the centered content off it from `md` up, by up to 24% of the viewport and by less on short screens. The new chat screen is the only screen with one.

### Grid

`Grid`, `Grid.System`, `Grid.Cell`, `Grid.Cross`, and `Grid.Spacer` in `packages/ui/src/components/grid.tsx`, built on `@ui-sdk/react/primitive`. Exposed 1px `--border` vertical column guides and intersection `+` crosshairs frame layout bands; multi-column `colSpan` cells default to opaque `background` or `card` surfaces so they cleanly occlude guide lines behind content.

## Icon

Cliora: a flat cel-shaded chibi mascot wearing a five-arch gold pearl coronet with a rose velvet dome and hourglass crest, set against a sky blue gradient and layered clouds inside a rounded square tile (`viewBox="0 0 128 128"`, `rx="32"`). The source lives at `assets/logo-concepts/cliora.svg` and is copied to `assets/icon.svg` and `apps/web/public/historica.svg` (the favicon and in-app brand mark). Other concepts remain in `assets/logo-concepts/`.

Inside the app, the 28px icon sits beside the wordmark "Historica" in `AppShell` at the top left on desktop (aligned with the floating rail) and at the top right on mobile, linking back to a fresh chat.

- Deeper cerulean at the top (`#1763BA` to `#6DBEF7`) keeps strong contrast against the blonde hair, gold coronet, and cream pearls.
- Layered cumulus clouds frame the sides while a soft navy drop shadow (`#092954`) and cool-gray collar shading keep figure-ground separation crisp at favicon sizes.
- A subtle inner rim hairline frames the tile on both light (`#fbf9ef`) and dark (`#08090a`) surfaces.

## Do and don't

- Do write a duration with its unit: `14 days`, `3 business days`.
- Don't use bold or uppercase headings.
- Don't fill large areas with rose, and don't add brand gradients.
- Don't outline cards or panels with a 1px border; separate them with fill and a soft shadow.
- Don't lift or grow a control on hover.
