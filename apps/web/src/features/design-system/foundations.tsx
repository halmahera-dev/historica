"use client";

import type { ReactNode } from "react";

import {
  Cancel01Icon,
  Cursor02Icon,
  FilterIcon,
  Moon02Icon,
  Search01Icon,
  Sun03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { TimeTravel } from "@/features/chat/time-travel";
import type { Trip } from "@/features/chat/time-travel";
import { ColorPair } from "@/features/design-system/color-pair";
import { Block, Frame, Row, Section } from "@/features/design-system/parts";

import { Button } from "@workspace/ui/components/button";

const pairs = [
  { name: "Page", tokens: "background / foreground", swatch: "bg-background text-foreground" },
  { name: "Panel", tokens: "card / card-foreground", swatch: "bg-card text-card-foreground" },
  {
    name: "Popover",
    tokens: "popover / popover-foreground",
    swatch: "bg-popover text-popover-foreground",
  },
  {
    name: "Ink pill",
    tokens: "primary / primary-foreground",
    swatch: "bg-primary text-primary-foreground",
  },
  {
    name: "Raised",
    tokens: "secondary / secondary-foreground",
    swatch: "bg-secondary text-secondary-foreground",
  },
  {
    name: "Muted text",
    tokens: "muted / muted-foreground",
    swatch: "bg-muted text-muted-foreground",
  },
  {
    name: "Hover wash",
    tokens: "accent / accent-foreground",
    swatch: "bg-accent text-accent-foreground",
  },
  {
    name: "Rose pill",
    tokens: "brand / brand-foreground",
    swatch: "bg-brand text-brand-foreground",
  },
  { name: "Rose text", tokens: "background / brand-text", swatch: "bg-background text-brand-text" },
  {
    name: "Error text",
    tokens: "background / destructive",
    swatch: "bg-background text-destructive",
  },
  {
    name: "Faint text",
    tokens: "background / faint-foreground",
    swatch: "bg-background text-faint-foreground",
  },
  {
    name: "Sidebar",
    tokens: "sidebar / sidebar-foreground",
    swatch: "bg-sidebar text-sidebar-foreground",
  },
];

const palette = [
  {
    group: "Surfaces",
    swatches: [
      { token: "background", className: "bg-background" },
      { token: "card", className: "bg-card" },
      { token: "surface-raised", className: "bg-surface-raised" },
    ],
  },
  {
    group: "Ink ladder",
    swatches: [
      { token: "6% wash", className: "bg-accent" },
      { token: "8% hairline", className: "bg-border" },
      { token: "12% fill", className: "bg-input" },
      { token: "foreground", className: "bg-foreground" },
    ],
  },
  {
    group: "Rose ladder",
    swatches: [
      { token: "8% wash", className: "bg-brand/8" },
      { token: "12% tint", className: "bg-brand/12" },
      { token: "24% ring", className: "bg-brand/24" },
      { token: "48% border", className: "bg-brand/48" },
      { token: "brand", className: "bg-brand" },
    ],
  },
  {
    group: "Charts",
    swatches: [
      { token: "chart-1", className: "bg-chart-1" },
      { token: "chart-2", className: "bg-chart-2" },
      { token: "chart-3", className: "bg-chart-3" },
      { token: "chart-4", className: "bg-chart-4" },
      { token: "chart-5", className: "bg-chart-5" },
    ],
  },
];

const specimens = [
  {
    style: "Display",
    spec: "Inter 620, 36 to 56px / 1.08",
    className: "type-display",
    copy: "What happened here?",
  },
  {
    style: "Headline",
    spec: "Inter 520, 32 to 48px / 1.05",
    className: "type-headline",
    copy: "Something went wrong",
  },
  {
    style: "Title",
    spec: "Inter 520, 20px / 1.3",
    className: "type-title",
    copy: "Fall of Constantinople",
  },
  {
    style: "Lead",
    spec: "Inter 400, 18 to 22px / 1.4",
    className: "type-lead",
    copy: "The siege began on 6 April and lasted 53 days.",
  },
  {
    style: "Body",
    spec: "Inter 400, 16px",
    className: "text-base",
    copy: "Ottoman forces under Mehmed II took the city on 29 May 1453.",
  },
  {
    style: "UI",
    spec: "Inter 500, 14px",
    className: "text-sm font-medium",
    copy: "Recent events",
  },
  {
    style: "Caption",
    spec: "Inter 400, 14px / 1.5",
    className: "type-caption",
    copy: "Dates follow the Julian calendar.",
  },
  { style: "Small", spec: "Inter 400, 12px", className: "text-xs", copy: "View the source" },
  {
    style: "Label",
    spec: "Inter 400, 11px, uppercase, +0.04em",
    className: "type-label",
    copy: "Verified",
  },
  {
    style: "Data",
    spec: "Inter 400, 12px, tabular figures",
    className: "text-xs tabular-nums",
    copy: "Book 7.33  53 days  1453-05-29",
  },
];

const radii = [
  {
    step: "Chip",
    value: "4px",
    use: "Request pills, key hints",
    className: "h-16 rounded-sm bg-surface-raised",
  },
  {
    step: "Row",
    value: "6px",
    use: "Menu and list rows",
    className: "h-16 rounded-md bg-surface-raised",
  },
  {
    step: "Inner",
    value: "8px",
    use: "Icon tiles, nested blocks",
    className: "h-16 rounded-xl bg-surface-raised",
  },
  {
    step: "Panel",
    value: "16px",
    use: "Cards, dialogs, panels",
    className: "h-16 rounded-4xl bg-surface-raised",
  },
  {
    step: "Pill",
    value: "full",
    use: "Buttons, badges, inputs",
    className: "h-16 rounded-full bg-surface-raised",
  },
];

const elevations = [
  { name: "Page", use: "background", className: "rounded-4xl bg-background" },
  {
    name: "Panel",
    use: "card, surface-lit, shadow-card",
    className: "rounded-4xl bg-card surface-lit shadow-card",
  },
  {
    name: "Raised",
    use: "surface-raised, inset hairline",
    className: "rounded-4xl bg-surface-raised shadow-inset",
  },
  { name: "Floating", use: "card, shadow-md", className: "rounded-4xl bg-card shadow-md" },
  { name: "Glass", use: "page at 82%, 20px blur", className: "rounded-4xl glass shadow-card" },
];

const icons = [Cursor02Icon, Search01Icon, FilterIcon, Cancel01Icon, Sun03Icon, Moon02Icon];

function TimeTravelDemo(): ReactNode {
  const [trip, setTrip] = useState<Trip>({ status: "traveling", year: 1519 });

  return <TimeTravel trip={trip} onArrive={() => setTrip({ ...trip, status: "arrived" })} />;
}

function Motion(): ReactNode {
  const [run, setRun] = useState(0);

  return (
    <Block
      name="Motion"
      use="Hover changes color in 160ms, and cards deepen their shadow. Press scales to 0.97."
    >
      <Frame>
        <div key={run} className="grid w-full gap-3 sm:grid-cols-2">
          <div className="blur-in rounded-4xl bg-card surface-lit p-4 shadow-card">
            <p className="text-sm font-medium">blur-in</p>
            <p className="text-xs text-muted-foreground">
              700ms, 8px blur and 8px rise. Hero and spread entries.
            </p>
          </div>
          <div className="rise-in rounded-4xl bg-card surface-lit p-4 shadow-card">
            <p className="text-sm font-medium">rise-in</p>
            <p className="text-xs text-muted-foreground">
              240ms. Chat messages and compact controls.
            </p>
          </div>
          <div className="rounded-4xl bg-card surface-lit p-4 shadow-card sm:col-span-2">
            <p className="text-sm font-medium">Time travel</p>
            <p className="text-xs text-muted-foreground">
              2.4s. The wait for an answer. The hourglass turns over and the year rolls back.
            </p>
            <TimeTravelDemo />
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setRun(run + 1)}>
          Play again
        </Button>
      </Frame>
    </Block>
  );
}

export function Foundations(): ReactNode {
  return (
    <Section
      id="foundations"
      title="Foundations"
      note="Every value here is read from globals.css. Contrast is measured in your browser, in the theme you are looking at."
    >
      <Block
        name="Color roles"
        use="A surface and the text that sits on it. 4.5:1 is the floor for body text."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pairs.map((pair) => (
            <ColorPair key={pair.name} {...pair} />
          ))}
        </div>
      </Block>

      <Block name="Palette" use="Three surfaces, one ink ladder, one rose ladder.">
        <Frame>
          {palette.map((group) => (
            <div key={group.group} className="flex flex-col gap-3">
              <p className="type-label text-muted-foreground">{group.group}</p>
              <div className="flex flex-wrap gap-4">
                {group.swatches.map((swatch) => (
                  <div key={swatch.token} className="flex w-24 flex-col gap-2">
                    <div className="h-12 overflow-hidden rounded-xl border bg-background">
                      <div className={swatch.className}>
                        <div className="h-12" />
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{swatch.token}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Frame>
      </Block>

      <Block name="Typography" use="Inter for everything.">
        <div className="flex flex-col divide-y rounded-4xl bg-card shadow-card">
          {specimens.map((row) => (
            <div key={row.style} className="grid items-baseline gap-2 p-4 md:grid-cols-3">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">{row.style}</span>
                <span className="text-xs text-muted-foreground">{row.spec}</span>
              </div>
              <p className="min-w-0 truncate md:col-span-2">
                <span className={row.className}>{row.copy}</span>
              </p>
            </div>
          ))}
        </div>
      </Block>

      <Block
        name="Radius"
        use="An inner corner is the outer corner minus the padding between them."
      >
        <Frame>
          <div className="flex flex-wrap gap-6">
            {radii.map((radius) => (
              <div key={radius.step} className="flex w-36 flex-col gap-2">
                <div className={radius.className} />
                <p className="text-sm font-medium">
                  {radius.step}{" "}
                  <span className="text-xs text-muted-foreground">{radius.value}</span>
                </p>
                <p className="text-xs text-muted-foreground">{radius.use}</p>
              </div>
            ))}
          </div>
        </Frame>
      </Block>

      <Block
        name="Elevation"
        use="Surfaces separate by fill and a soft shadow. Floating layers cast a deeper one."
      >
        <Frame>
          <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {elevations.map((elevation) => (
              <div key={elevation.name} className={elevation.className}>
                <div className="flex h-24 flex-col justify-end gap-1 rounded-4xl p-4">
                  <p className="text-sm font-medium">{elevation.name}</p>
                  <p className="text-xs text-muted-foreground">{elevation.use}</p>
                </div>
              </div>
            ))}
          </div>
        </Frame>
      </Block>

      <Motion />

      <Block name="Icons" use="Hugeicons, stroke 1.8, in ink or muted ink.">
        <Frame>
          <Row>
            {icons.map((icon, index) => (
              <HugeiconsIcon key={index} icon={icon} strokeWidth={1.8} className="size-5" />
            ))}
          </Row>
          <div className="text-muted-foreground">
            <Row>
              {icons.map((icon, index) => (
                <HugeiconsIcon key={index} icon={icon} strokeWidth={1.8} className="size-4" />
              ))}
            </Row>
          </div>
        </Frame>
      </Block>
    </Section>
  );
}
