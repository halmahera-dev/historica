# Design

This page is the reference for how Saga looks. The values match `packages/ui/src/styles/globals.css`. When a token there changes, update this page in the same change.

The system pairs quiet neutral surfaces with a solid rose brand color (`oklch(64.5% 0.246 16.439)`) without gradients.

## Character

- Near-black in dark, warm cream paper in light, and an 8% hairline between surfaces. Color carries meaning, not decoration.
- One rose accent marks state, focus, and the hero action as a solid pill, with no gradients.
- Every one-line control is a pill. Cards, dialogs, and panels have 12px corners.
- A panel sits one step above the page, with a hairline and a faint light across its top half. Only floating layers cast a shadow.
- Hover changes color only. Nothing lifts or bounces. Controls shrink to 0.97 on press.

Dark is the source scheme, and the app opens in dark.

The living version of this page is `/design-system`, built in `apps/web/src/features/design-system` from the real tokens and components. When you add a component or a variant, show it there in the same change.

## Components are built on ui-sdk

Every component in `packages/ui/src/components` is built on `@ui-sdk/react`. Do not import `@base-ui/react` or any `@radix-ui/*` package. The shadcn CLI adds components written for Base UI, so port each new one to the matching `@ui-sdk/react/<name>` entry before you commit it. The ui-sdk docs ship in `node_modules/@ui-sdk/react/docs/llms.txt`.

## Color

### Source colors

| Token                | Light                        | Dark                         | Use                     |
| -------------------- | ---------------------------- | ---------------------------- | ----------------------- |
| `--background`       | `#f2f1ed`                    | `#08090a`                    | Page                    |
| `--card`             | `#f7f7f4`                    | `#0f1011`                    | Panel, popover, sidebar |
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

Inter for UI, body text, and headlines, and Geist Mono for IDs, dates, and column labels. Sizes follow the Tailwind / shadcn scale (`text-sm` is 14px, body defaults to 16px). Headlines and titles use 520, controls use 500.

| Style      | Family | Weight | Size and line height | Tracking | Use                                  |
| ---------- | ------ | ------ | -------------------- | -------- | ------------------------------------ |
| Display    | Inter  | 520    | 36 to 56px, 1.08     | −0.03em  | Hero headline, one per screen        |
| Headline   | Inter  | 520    | 32 to 48px, 1.05     | −0.028em | Error page heading                   |
| Title      | Inter  | 520    | 20px, 1.3            | −0.014em | Card, dialog, and popover titles     |
| Lead       | Inter  | 400    | 18 to 22px, 1.4      | −0.011em | The line under a display or headline |
| Body       | Inter  | 400    | 16px (`text-base`)   | 0        | Default page text                    |
| UI / Sm    | Inter  | 500    | 14px (`text-sm`)     | 0        | Buttons, tabs, sidebar rows          |
| Caption    | Inter  | 400    | 14px, 1.5            | 0        | Field help text and panel notes      |
| Small      | Inter  | 400    | 12px (`text-xs`)     | 0        | Summaries, quotes, source links      |
| Badge      | Inter  | 500    | 12px (`text-xs`)     | 0        | Badges                               |
| Mono label | Mono   | 400    | 11px, uppercase      | +0.04em  | Status label, filter group labels    |
| Mono data  | Mono   | 400    | 12px                 | 0        | Dates, citations, chart values, code |

The root layout loads both families. Inter is a Latin subset in `apps/web/src/app/fonts`, loaded with `next/font/local`, and its optical size follows the font size. Geist Mono comes from the `geist` npm package.

The `font-sans` and `font-mono` utilities also set the OpenType features, because one code means different things in each family. Inter uses `cv05` (tailed `l`), `cv08` (serifed `I`), `ss07` (square punctuation), and `ss08` (square quotes). Geist uses `ss01` and `ss08`. Set a family with its utility, not with `font-family` alone.

Never set a heading in uppercase.

### Rendered markdown

`packages/ui/src/styles/typeset.css` is [shadcn/typeset](https://ui.shadcn.com/docs/typeset), copied unchanged. A container with `typeset typeset-chat` styles the headings, lists, tables and code inside it. `typeset-chat` sets 15px type, 1.75 leading and 1.25em flow in Inter, with headings at 520. Your messages and `Reply` use it through `TypesetText`, which renders markdown and drops links and images. Add `not-typeset` to leave an embedded component alone.

## Shape

| Step  | Radius | Use                                    |
| ----- | ------ | -------------------------------------- |
| Chip  | 4px    | Request pills, keyboard hints          |
| Row   | 6px    | Menu rows, list rows                   |
| Inner | 8px    | Icon tiles, nested blocks              |
| Panel | 12px   | Cards, dialogs, popovers, panels       |
| Pill  | full   | Buttons, badges, inputs, selects, tabs |

An inner corner is the outer corner minus the padding between them.

## Elevation

| Surface  | Look                                                 |
| -------- | ---------------------------------------------------- |
| Page     | `--background`                                       |
| Panel    | `--card`, hairline, and `surface-lit` across the top |
| Raised   | `--surface-raised` with an inset hairline            |
| Floating | `--card` with `shadow-md`, which is `0 2px 32px`     |
| Glass    | `glass`, the page at 82% with a 20px blur            |

## Motion

- Hover: color only, 160ms.
- Enter: `blur-in` (700ms with an 8px blur and 8px rise, staggered by 70ms via `stagger-0..4`) on hero and spread entries, plus `rise-in` (240ms) for compact controls.
- Press: scale to 0.97 (`pressable`).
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

### Segmented

`Segmented` and `SegmentedItem` in `packages/ui/src/components/segmented.tsx`, built on `@ui-sdk/react/radio`. A pill track at ink 6% holds pill options. The checked option takes the card fill and the hairline. Use it for a choice of two to four short answers.

### Cards and panels

`bg-card surface-lit rounded-4xl shadow-card`, where `shadow-card` is the hairline. No drop shadow. A card whose content is a live asset changes its hairline to rose at 48% on hover.

### Grid

`Grid`, `Grid.System`, `Grid.Cell`, `Grid.Cross`, and `Grid.Spacer` in `packages/ui/src/components/grid.tsx`, built on `@ui-sdk/react/primitive`. Exposed 1px `--border` vertical column guides and intersection `+` crosshairs frame layout bands; multi-column `colSpan` cells default to opaque `background` or `card` surfaces so they cleanly occlude guide lines behind content.

## Icon

Portal: two arches receding toward a doorway. The source is `assets/logo-concepts/portal.svg`, copied to `assets/icon.svg` and `apps/web/public/saga.svg`. Other concepts live beside it.

The mark follows the same construction as the Venti icon:

- A 32-unit tile with 8-unit corners in `#0A0A0A`, a soft glow from the top right, and a 0.7 rim hairline that fades from top to bottom.
- The arches are gray, lit from top to bottom. The doorway is the only color: brand red with a soft glow.
- Depth comes from value and weight. The front arch is 2.9 wide and lighter, and the arch behind it is 2.05 wide and darker.
- Round caps on every stroke.

## Do and don't

- Do write a duration with its unit: `14 days`, `3 business days`.
- Don't use bold or uppercase headings.
- Don't fill large areas with rose, and don't add brand gradients.
- Don't cast a shadow from a flat panel.
- Don't lift or grow a control on hover.
