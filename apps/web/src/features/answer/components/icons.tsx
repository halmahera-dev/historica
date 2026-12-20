import type { IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";

import {
  AnchorIcon,
  Bread01Icon,
  Book02Icon,
  BombIcon,
  CamelIcon,
  Castle01Icon,
  ChurchIcon,
  City01Icon,
  CoffeeBeansIcon,
  Coins01Icon,
  CompassIcon,
  CrownIcon,
  FactoryIcon,
  FireIcon,
  FishIcon,
  Flag01Icon,
  FlaskConicalIcon,
  GoldIngotsIcon,
  HammerIcon,
  HandshakeIcon,
  HorseIcon,
  House01Icon,
  JusticeScale01Icon,
  LandmarkIcon,
  LightbulbIcon,
  Medicine02Icon,
  Mosque01Icon,
  MountainIcon,
  MusicNote01Icon,
  PaintBrush01Icon,
  PyramidIcon,
  QuillWrite01Icon,
  SailboatOffshoreIcon,
  ScrollIcon,
  Shield01Icon,
  SkullIcon,
  SwordsIcon,
  BacteriaIcon,
  Telescope01Icon,
  Train01Icon,
  TreesIcon,
  UserGroupIcon,
  WavesIcon,
  WheatIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import type { IconName } from "@workspace/answer/spec";

import { iconNames } from "@workspace/answer/spec";

const historyIcons: Readonly<Record<IconName, IconSvgElement>> = {
  ship: SailboatOffshoreIcon,
  army: SwordsIcon,
  ruler: CrownIcon,
  castle: Castle01Icon,
  temple: LandmarkIcon,
  church: ChurchIcon,
  mosque: Mosque01Icon,
  pyramid: PyramidIcon,
  city: City01Icon,
  home: House01Icon,
  people: UserGroupIcon,
  horse: HorseIcon,
  camel: CamelIcon,
  coin: Coins01Icon,
  gold: GoldIngotsIcon,
  trade: HandshakeIcon,
  crop: WheatIcon,
  bread: Bread01Icon,
  fish: FishIcon,
  coffee: CoffeeBeansIcon,
  fire: FireIcon,
  death: SkullIcon,
  disease: BacteriaIcon,
  medicine: Medicine02Icon,
  book: Book02Icon,
  scroll: ScrollIcon,
  writing: QuillWrite01Icon,
  law: JusticeScale01Icon,
  flag: Flag01Icon,
  shield: Shield01Icon,
  bomb: BombIcon,
  factory: FactoryIcon,
  train: Train01Icon,
  science: FlaskConicalIcon,
  idea: LightbulbIcon,
  telescope: Telescope01Icon,
  compass: CompassIcon,
  anchor: AnchorIcon,
  mountain: MountainIcon,
  water: WavesIcon,
  tree: TreesIcon,
  tool: HammerIcon,
  art: PaintBrush01Icon,
  music: MusicNote01Icon,
};

const knownIcons = new Set<string>(iconNames);
const svgNamespace = "http://www.w3.org/2000/svg";

function isIconName(value: string): value is IconName {
  return knownIcons.has(value);
}

function svgAttributeName(reactName: string): string {
  return reactName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** Reads an icon name from a streaming prop, ignoring names the app cannot draw. */
export function readIcon(value: unknown): IconName | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const name = value.trim().toLowerCase();
  return isIconName(name) ? name : undefined;
}

/** One history icon drawn with the current text color. Inside another SVG, `x` and `y` place it. */
export function HistoryIcon({
  name,
  size = 16,
  x,
  y,
  className,
}: {
  readonly name: IconName;
  readonly size?: number;
  readonly x?: number;
  readonly y?: number;
  readonly className?: string;
}): ReactNode {
  return (
    <HugeiconsIcon
      icon={historyIcons[name]}
      size={size}
      x={x}
      y={y}
      strokeWidth={1.7}
      className={className}
      aria-hidden
    />
  );
}

/** Builds a history icon as a plain SVG element for map markers, which live outside React. */
export function createIconElement(name: IconName, size: number): SVGSVGElement {
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  for (const [tag, attributes] of historyIcons[name]) {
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
