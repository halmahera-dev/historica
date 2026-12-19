import type { StyleSpecification } from "maplibre-gl";

const openFreeMapTilesUrl = "https://tiles.openfreemap.org/planet";
const openFreeMapGlyphsUrl = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

interface AtlasPalette {
  readonly land: string;
  readonly landcover: string;
  readonly water: string;
  readonly waterway: string;
  readonly coastline: string;
  readonly modernBoundary: string;
  readonly waterLabel: string;
  readonly waterHalo: string;
  readonly placeLabel: string;
  readonly placeHalo: string;
  readonly road: string;
}

const palettes: Readonly<Record<"light" | "dark", AtlasPalette>> = {
  light: {
    land: "#f1e6cf",
    landcover: "#e3d6b8",
    water: "#c5d3d0",
    waterway: "#9cb1af",
    coastline: "#8f7553",
    modernBoundary: "#9d8668",
    waterLabel: "#566a69",
    waterHalo: "#c5d3d0",
    placeLabel: "#3f3021",
    placeHalo: "#f1e6cf",
    road: "#d7c7a7",
  },
  dark: {
    land: "#1d1915",
    landcover: "#26201a",
    water: "#0f1519",
    waterway: "#27373e",
    coastline: "#695843",
    modernBoundary: "#5e4e3b",
    waterLabel: "#7d9299",
    waterHalo: "#0f1519",
    placeLabel: "#dfd2bd",
    placeHalo: "#1d1915",
    road: "#332b22",
  },
};

/** Builds a vintage atlas MapLibre v8 style backed by OpenFreeMap tiles with zero API key. */
export function buildAtlasStyle(mode: "light" | "dark", hideModern: boolean): StyleSpecification {
  const p = palettes[mode];
  const layers: StyleSpecification["layers"] = [
    {
      id: "atlas-background",
      type: "background",
      paint: { "background-color": p.land },
    },
    {
      id: "atlas-landcover",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: ["in", "class", "wood", "forest", "grass", "wetland"],
      paint: {
        "fill-color": p.landcover,
        "fill-opacity": mode === "light" ? 0.55 : 0.48,
      },
    },
    {
      id: "atlas-water",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "water",
      paint: {
        "fill-color": p.water,
      },
    },
    {
      id: "atlas-coastline",
      type: "line",
      source: "openmaptiles",
      "source-layer": "water",
      paint: {
        "line-color": p.coastline,
        "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.7, 6, 1.15],
        "line-opacity": mode === "light" ? 0.55 : 0.65,
      },
    },
    {
      id: "atlas-waterway",
      type: "line",
      source: "openmaptiles",
      "source-layer": "waterway",
      filter: ["in", "class", "river", "canal"],
      paint: {
        "line-color": p.waterway,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.4, 8, 1.2],
        "line-opacity": 0.65,
      },
    },
  ];

  if (!hideModern) {
    layers.push(
      {
        id: "atlas-roads",
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: 6,
        filter: ["in", "class", "motorway", "trunk", "primary"],
        paint: {
          "line-color": p.road,
          "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.5, 11, 1.3],
          "line-opacity": 0.55,
        },
      },
      {
        id: "atlas-modern-boundary",
        type: "line",
        source: "openmaptiles",
        "source-layer": "boundary",
        filter: ["all", ["==", "admin_level", 2], ["!=", "maritime", 1]],
        paint: {
          "line-color": p.modernBoundary,
          "line-width": 1,
          "line-opacity": 0.55,
          "line-dasharray": [3, 2],
        },
      },
    );
  }

  layers.push(
    {
      id: "atlas-water-label",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "water_name",
      filter: ["in", "class", "ocean", "sea", "gulf", "bay", "lake"],
      layout: {
        "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]],
        "text-font": ["Noto Sans Italic"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 1, 9, 5, 12],
        "text-letter-spacing": 0.14,
        "text-max-width": 8,
      },
      paint: {
        "text-color": p.waterLabel,
        "text-halo-color": p.waterHalo,
        "text-halo-width": 1,
        "text-opacity": 0.8,
      },
    },
    {
      id: "atlas-place-city",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 4,
      filter: ["in", "class", "city", "town"],
      layout: {
        "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]],
        "text-font": ["Noto Sans Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 4, 9.5, 9, 12],
        "text-optional": true,
      },
      paint: {
        "text-color": p.placeLabel,
        "text-halo-color": p.placeHalo,
        "text-halo-width": 1.1,
        "text-opacity": hideModern ? 0.45 : 0.78,
      },
    },
  );

  if (!hideModern) {
    layers.push({
      id: "atlas-place-country",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      maxzoom: 6,
      filter: ["==", "class", "country"],
      layout: {
        "text-field": ["upcase", ["coalesce", ["get", "name:en"], ["get", "name"]]],
        "text-font": ["Noto Sans Bold"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 1, 8.5, 5, 11.5],
        "text-letter-spacing": 0.12,
        "text-max-width": 7,
      },
      paint: {
        "text-color": p.placeLabel,
        "text-halo-color": p.placeHalo,
        "text-halo-width": 1.2,
        "text-opacity": 0.65,
      },
    });
  }

  return {
    version: 8,
    name: mode === "light" ? "Historica Parchment Atlas" : "Historica Obsidian Atlas",
    sources: {
      openmaptiles: {
        type: "vector",
        url: openFreeMapTilesUrl,
        attribution:
          '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
      },
    },
    glyphs: openFreeMapGlyphsUrl,
    layers,
  };
}
