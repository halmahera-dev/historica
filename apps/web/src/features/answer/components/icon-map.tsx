"use client";

import type { IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";

import {
  Airplane01Icon,
  AnchorIcon,
  Archive01Icon,
  AxeIcon,
  BombIcon,
  BookOpen01Icon,
  BridgeIcon,
  Building01Icon,
  CampfireIcon,
  Castle01Icon,
  Certificate01Icon,
  ChinaTempleIcon,
  ChurchIcon,
  Coins01Icon,
  ColosseumIcon,
  Compass01Icon,
  ContractsIcon,
  Crown02Icon,
  Factory01Icon,
  Flag01Icon,
  FlameIcon,
  FlaskConicalIcon,
  FootprintsIcon,
  FortressIcon,
  Globe02Icon,
  HorseIcon,
  HourglassIcon,
  JusticeScale01Icon,
  KnightShieldIcon,
  LibraryBigIcon,
  LighthouseIcon,
  Medal01Icon,
  Mosque01Icon,
  MountainIcon,
  PyramidIcon,
  QuillWrite01Icon,
  Rocket01Icon,
  SailboatIcon,
  ScrollIcon,
  ShipIcon,
  SkullIcon,
  SpartanHelmetIcon,
  SpeedTrain01Icon,
  Stamp01Icon,
  Sword01Icon,
  Telescope01Icon,
  UserGroupIcon,
  WashingtonMonumentIcon,
  WheatIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import type { HistoricalIconId } from "@workspace/answer/icons";
import { historicalIconSchema } from "@workspace/answer/icons";

const iconRegistry: Readonly<Record<HistoricalIconId, IconSvgElement>> = {
  sword: Sword01Icon,
  shield: KnightShieldIcon,
  helmet: SpartanHelmetIcon,
  crown: Crown02Icon,
  flag: Flag01Icon,
  fortress: FortressIcon,
  castle: Castle01Icon,
  bomb: BombIcon,
  axe: AxeIcon,
  ship: ShipIcon,
  sailboat: SailboatIcon,
  anchor: AnchorIcon,
  compass: Compass01Icon,
  footprints: FootprintsIcon,
  horse: HorseIcon,
  train: SpeedTrain01Icon,
  airplane: Airplane01Icon,
  rocket: Rocket01Icon,
  pyramid: PyramidIcon,
  temple: ChinaTempleIcon,
  colosseum: ColosseumIcon,
  church: ChurchIcon,
  mosque: Mosque01Icon,
  lighthouse: LighthouseIcon,
  bridge: BridgeIcon,
  monument: WashingtonMonumentIcon,
  mountain: MountainIcon,
  city: Building01Icon,
  globe: Globe02Icon,
  factory: Factory01Icon,
  quill: QuillWrite01Icon,
  scroll: ScrollIcon,
  book: BookOpen01Icon,
  library: LibraryBigIcon,
  contract: ContractsIcon,
  certificate: Certificate01Icon,
  stamp: Stamp01Icon,
  coins: Coins01Icon,
  scale: JusticeScale01Icon,
  telescope: Telescope01Icon,
  flask: FlaskConicalIcon,
  wheat: WheatIcon,
  campfire: CampfireIcon,
  flame: FlameIcon,
  hourglass: HourglassIcon,
  skull: SkullIcon,
  archive: Archive01Icon,
  medal: Medal01Icon,
  people: UserGroupIcon,
};

const svgNamespace = "http://www.w3.org/2000/svg";

function svgAttributeName(reactName: string): string {
  return reactName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** Parses a streaming prop value into a curated historical icon id when valid. */
export function readHistoricalIcon(value: unknown): HistoricalIconId | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const parsed = historicalIconSchema.safeParse(value.trim().toLowerCase());
  return parsed.success ? parsed.data : undefined;
}

/** Renders a curated historical icon from the static Hugeicons registry. */
export function HistoricalIcon({
  name,
  size = 15,
  strokeWidth = 1.75,
  x,
  y,
  className,
}: {
  readonly name: HistoricalIconId;
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly x?: number;
  readonly y?: number;
  readonly className?: string;
}): ReactNode {
  return (
    <HugeiconsIcon
      icon={iconRegistry[name]}
      size={size}
      strokeWidth={strokeWidth}
      x={x}
      y={y}
      className={className}
      aria-hidden
    />
  );
}

/** Builds a curated historical icon as a plain SVG element for map markers outside React. */
export function createHistoricalIconElement(name: HistoricalIconId, size: number): SVGSVGElement {
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  for (const [tag, attributes] of iconRegistry[name]) {
    const child = document.createElementNS(svgNamespace, tag);
    for (const [key, value] of Object.entries(attributes)) {
      if (key !== "key") {
        child.setAttribute(svgAttributeName(key), String(value));
      }
    }
    child.setAttribute("stroke-width", "1.7");
    svg.append(child);
  }
  return svg;
}
