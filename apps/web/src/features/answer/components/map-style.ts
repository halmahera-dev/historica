import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

/** The page theme a map is drawn for. */
export type MapMode = "light" | "dark";

interface VintagePalette {
  readonly land: string;
  readonly sea: string;
  readonly coast: string;
  readonly ink: string;
}

const vintagePalettes: Readonly<Record<MapMode, VintagePalette>> = {
  light: { land: "#efe4c9", sea: "#c4d3cb", coast: "#8f7d5c", ink: "#6b5a3e" },
  dark: { land: "#29231a", sea: "#151d1f", coast: "#5e5241", ink: "#c9b48c" },
};

/** Ink colors for shaded realms, by tone. Tone 0 is the realm the answer is about. */
export const realmInks: Readonly<Record<MapMode, readonly string[]>> = {
  light: ["#9f1239", "#1e3a8a", "#a16207", "#3f6212"],
  dark: ["#fb7185", "#93c5fd", "#fcd34d", "#bef264"],
};

/** Route ink by theme. */
export const routeInks: Readonly<Record<MapMode, string>> = {
  light: "#9f1239",
  dark: "#fb7185",
};

function sourceLayerOf(layer: LayerSpecification): string | undefined {
  return "source-layer" in layer ? layer["source-layer"] : undefined;
}

/**
 * Restyles one basemap layer as an old printed map: parchment land, pale sea, drawn coasts and rivers.
 * Labels, roads, buildings and today's borders are dropped, because they would date a historical map wrongly.
 */
export function vintageLayer(
  layer: LayerSpecification,
  palette: VintagePalette,
): LayerSpecification | null {
  if (layer.type === "background") {
    return { ...layer, paint: { "background-color": palette.land } };
  }
  const sourceLayer = sourceLayerOf(layer);
  if (layer.type === "fill" && sourceLayer === "water") {
    return {
      ...layer,
      paint: { "fill-color": palette.sea, "fill-outline-color": palette.coast },
    };
  }
  if (layer.type === "fill" && sourceLayer === "landcover") {
    return { ...layer, paint: { "fill-color": palette.ink, "fill-opacity": 0.07 } };
  }
  if (layer.type === "line" && sourceLayer === "waterway") {
    return {
      ...layer,
      paint: { ...layer.paint, "line-color": palette.coast, "line-opacity": 0.45 },
    };
  }
  return null;
}

const ownPrefix = "saga-";

/**
 * Turns a CARTO vector style into the vintage look for the given theme. Pass it as MapLibre's `transformStyle`.
 * Historica's own `saga-` sources and layers carry over, so a theme switch keeps routes and realms drawn.
 */
export function vintageStyle(
  mode: MapMode,
): (previous: StyleSpecification | undefined, next: StyleSpecification) => StyleSpecification {
  const palette = vintagePalettes[mode];
  return (previous, next) => {
    const keptLayers = (previous?.layers ?? []).filter((layer) => layer.id.startsWith(ownPrefix));
    const keptSources = Object.fromEntries(
      Object.entries(previous?.sources ?? {}).filter(([id]) => id.startsWith(ownPrefix)),
    );
    return {
      ...next,
      sources: { ...next.sources, ...keptSources },
      layers: [
        ...next.layers.flatMap((layer) => {
          const restyled = vintageLayer(layer, palette);
          return restyled ? [restyled] : [];
        }),
        ...keptLayers,
      ],
    };
  };
}
