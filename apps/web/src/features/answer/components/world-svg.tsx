import type { ReactNode } from "react";

export interface ProjectedPoint {
  readonly x: number;
  readonly y: number;
}

export interface LatLon {
  readonly lat: number;
  readonly lon: number;
}

export interface MapViewport {
  readonly viewBox: string;
  readonly scale: number;
}

const mapWidth = 720;
const mapHeight = 360;
const minViewWidth = 150;
const minViewHeight = 75;

/** Projects latitude and longitude into the 720x360 world SVG viewBox. */
export function projectLonLat(lon: number, lat: number): ProjectedPoint {
  const clampedLon = Math.max(-180, Math.min(180, lon));
  const clampedLat = Math.max(-85, Math.min(85, lat));
  return {
    x: Number((((clampedLon + 180) / 360) * mapWidth).toFixed(2)),
    y: Number((((90 - clampedLat) / 180) * mapHeight).toFixed(2)),
  };
}

/** Computes a padded 2:1 SVG viewBox fitted to projected stops or pins with world context. */
export function computeMapViewport(points: readonly ProjectedPoint[]): MapViewport {
  if (points.length === 0) {
    return { viewBox: `0 0 ${mapWidth} ${mapHeight}`, scale: 1 };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    if (point.x < minX) minX = point.x;
    if (point.x > maxX) maxX = point.x;
    if (point.y < minY) minY = point.y;
    if (point.y > maxY) maxY = point.y;
  }

  const rawWidth = maxX - minX;
  const rawHeight = maxY - minY;
  const padX = Math.max(24, rawWidth * 0.35);
  const padY = Math.max(12, rawHeight * 0.35);
  let targetWidth = Math.max(minViewWidth, rawWidth + padX * 2);
  let targetHeight = Math.max(minViewHeight, rawHeight + padY * 2);

  if (targetWidth / targetHeight > 2) {
    targetHeight = targetWidth / 2;
  } else {
    targetWidth = targetHeight * 2;
  }

  if (targetWidth >= mapWidth || targetHeight >= mapHeight) {
    return { viewBox: `0 0 ${mapWidth} ${mapHeight}`, scale: 1 };
  }

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const vx = Math.max(0, Math.min(mapWidth - targetWidth, centerX - targetWidth / 2));
  const vy = Math.max(0, Math.min(mapHeight - targetHeight, centerY - targetHeight / 2));

  return {
    viewBox: `${vx.toFixed(2)} ${vy.toFixed(2)} ${targetWidth.toFixed(2)} ${targetHeight.toFixed(2)}`,
    scale: targetWidth / mapWidth,
  };
}

function polygonPath(coords: readonly (readonly [number, number])[]): string {
  if (coords.length === 0) {
    return "";
  }
  return `${coords
    .map(([lon, lat], index) => {
      const point = projectLonLat(lon, lat);
      return `${index === 0 ? "M" : "L"}${point.x} ${point.y}`;
    })
    .join(" ")} Z`;
}

const continents: readonly (readonly (readonly [number, number])[])[] = [
  [
    [-168, 66],
    [-156, 71],
    [-136, 69],
    [-120, 72],
    [-95, 70],
    [-82, 63],
    [-92, 56],
    [-78, 52],
    [-64, 60],
    [-55, 52],
    [-66, 44],
    [-74, 40],
    [-81, 31],
    [-80, 25],
    [-83, 29],
    [-90, 29],
    [-97, 26],
    [-96, 19],
    [-87, 21],
    [-83, 14],
    [-78, 9],
    [-84, 9],
    [-92, 14],
    [-105, 19],
    [-110, 24],
    [-114, 31],
    [-117, 32],
    [-124, 40],
    [-125, 49],
    [-136, 58],
    [-152, 60],
    [-164, 55],
  ],
  [
    [-52, 60],
    [-42, 60],
    [-22, 71],
    [-18, 81],
    [-46, 83],
    [-68, 77],
    [-54, 68],
  ],
  [
    [-78, 9],
    [-71, 12],
    [-61, 10],
    [-50, 1],
    [-35, -6],
    [-38, -15],
    [-43, -23],
    [-53, -34],
    [-62, -41],
    [-67, -50],
    [-68, -55],
    [-74, -52],
    [-73, -40],
    [-71, -30],
    [-70, -18],
    [-77, -12],
    [-81, -5],
    [-78, 2],
  ],
  [
    [-10, 36],
    [-9, 43],
    [-2, 44],
    [-5, 48],
    [2, 51],
    [8, 54],
    [9, 58],
    [5, 61],
    [15, 69],
    [28, 71],
    [40, 67],
    [32, 60],
    [24, 60],
    [20, 55],
    [14, 54],
    [10, 44],
    [15, 40],
    [18, 40],
    [13, 45],
    [20, 39],
    [23, 37],
    [29, 41],
    [36, 46],
    [40, 43],
    [36, 36],
    [27, 36],
    [15, 38],
    [5, 43],
    [-5, 36],
  ],
  [
    [-6, 50],
    [1, 51],
    [-2, 58],
    [-6, 57],
  ],
  [
    [-17, 15],
    [-13, 28],
    [-6, 36],
    [10, 37],
    [12, 33],
    [24, 32],
    [32, 31],
    [36, 26],
    [43, 12],
    [51, 12],
    [44, 2],
    [40, -11],
    [35, -24],
    [28, -33],
    [18, -35],
    [14, -22],
    [12, -6],
    [8, 4],
    [-5, 5],
    [-15, 11],
  ],
  [
    [44, -25],
    [49, -12],
    [50, -17],
    [47, -25],
  ],
  [
    [36, 36],
    [35, 30],
    [43, 13],
    [58, 22],
    [51, 28],
    [56, 26],
    [62, 25],
    [69, 23],
    [77, 8],
    [85, 20],
    [91, 22],
    [98, 15],
    [103, 2],
    [104, 10],
    [109, 13],
    [107, 21],
    [116, 23],
    [122, 31],
    [119, 38],
    [126, 39],
    [129, 35],
    [131, 42],
    [141, 52],
    [157, 51],
    [163, 60],
    [178, 66],
    [160, 70],
    [126, 73],
    [98, 76],
    [68, 70],
    [52, 66],
    [44, 54],
    [48, 45],
    [53, 40],
    [42, 41],
  ],
  [
    [130, 31],
    [141, 38],
    [145, 44],
    [140, 41],
    [136, 35],
  ],
  [
    [119, 18],
    [124, 13],
    [126, 7],
    [121, 9],
    [120, 14],
  ],
  [
    [96, 5],
    [105, -6],
    [114, -8],
    [108, -2],
    [102, 1],
  ],
  [
    [114, -22],
    [122, -17],
    [131, -12],
    [136, -12],
    [142, -11],
    [146, -18],
    [153, -27],
    [150, -37],
    [140, -38],
    [131, -32],
    [115, -34],
  ],
  [
    [172, -35],
    [178, -38],
    [173, -44],
    [167, -46],
    [170, -41],
  ],
];

const continentPaths = continents.map(polygonPath);
const gridLongitudes = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const gridLatitudes = [-60, -30, 0, 30, 60];

function curvedSegment(a: ProjectedPoint, b: ProjectedPoint): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) {
    return `M${a.x} ${a.y} L${b.x} ${b.y}`;
  }
  const offset = Math.min(28, len * 0.14);
  const mx = (a.x + b.x) / 2 - (dy / len) * offset * 0.35;
  const my = (a.y + b.y) / 2 + (dx / len) * offset * 0.35 - offset * 0.25;
  return `M${a.x} ${a.y} Q${mx.toFixed(2)} ${my.toFixed(2)} ${b.x} ${b.y}`;
}

function isSamePlace(a: LatLon, b: LatLon | undefined): boolean {
  return a.lat === b?.lat && a.lon === b.lon;
}

function buildRoutePairs(
  stops: readonly LatLon[],
  closedLoop: boolean,
): readonly (readonly [LatLon, LatLon])[] {
  if (stops.length < 2) {
    return [];
  }
  const pairs: readonly (readonly [LatLon, LatLon])[] = stops
    .slice(0, -1)
    .map((stop, index) => {
      const next = stops[index + 1];
      return next ? ([stop, next] as const) : null;
    })
    .filter((pair): pair is readonly [LatLon, LatLon] => pair !== null);

  return closedLoop &&
    stops.length > 2 &&
    stops[0] &&
    !isSamePlace(stops[0], stops[stops.length - 1])
    ? [...pairs, [stops[stops.length - 1], stops[0]] as const]
    : pairs;
}

/** True when any leg between ordered stops crosses the 180th meridian. */
export function hasAntimeridianCrossing(stops: readonly LatLon[], closedLoop: boolean): boolean {
  return buildRoutePairs(stops, closedLoop).some(
    ([start, end]) => Math.abs(end.lon - start.lon) > 180,
  );
}

/** Builds GeoJSON `[lon, lat]` coordinate segments for each route leg, splitting dateline crossings at +-180 deg. */
export function buildRouteGeoJsonLegs(
  stops: readonly LatLon[],
  closedLoop: boolean,
): readonly (readonly (readonly [readonly [number, number], readonly [number, number]])[])[] {
  const pairs = buildRoutePairs(stops, closedLoop);
  const legs: (readonly [readonly [number, number], readonly [number, number]])[][] = [];

  for (const [start, end] of pairs) {
    const rawDeltaLon = end.lon - start.lon;
    if (Math.abs(rawDeltaLon) <= 180) {
      legs.push([
        [
          [start.lon, start.lat],
          [end.lon, end.lat],
        ],
      ]);
      continue;
    }
    const wrappedDeltaLon = rawDeltaLon > 180 ? rawDeltaLon - 360 : rawDeltaLon + 360;
    const edgeStartLon = wrappedDeltaLon < 0 ? -180 : 180;
    const edgeEndLon = -edgeStartLon;
    const ratio = (edgeStartLon - start.lon) / wrappedDeltaLon;
    const crossLat = Number((start.lat + ratio * (end.lat - start.lat)).toFixed(4));
    legs.push([
      [
        [start.lon, start.lat],
        [edgeStartLon, crossLat],
      ],
      [
        [edgeEndLon, crossLat],
        [end.lon, end.lat],
      ],
    ]);
  }

  return legs;
}

/** Builds the curved strokes of each leg between ordered stops. A leg across the antimeridian has two. */
export function buildRouteLegs(
  stops: readonly LatLon[],
  closedLoop: boolean,
): readonly (readonly string[])[] {
  const allPairs = buildRoutePairs(stops, closedLoop);
  const legs: string[][] = [];

  for (const [start, end] of allPairs) {
    const rawDeltaLon = end.lon - start.lon;
    if (Math.abs(rawDeltaLon) <= 180) {
      legs.push([
        curvedSegment(projectLonLat(start.lon, start.lat), projectLonLat(end.lon, end.lat)),
      ]);
      continue;
    }
    const wrappedDeltaLon = rawDeltaLon > 180 ? rawDeltaLon - 360 : rawDeltaLon + 360;
    const edgeStartLon = wrappedDeltaLon < 0 ? -180 : 180;
    const edgeEndLon = -edgeStartLon;
    const ratio = (edgeStartLon - start.lon) / wrappedDeltaLon;
    const crossLat = start.lat + ratio * (end.lat - start.lat);
    legs.push([
      curvedSegment(projectLonLat(start.lon, start.lat), projectLonLat(edgeStartLon, crossLat)),
      curvedSegment(projectLonLat(edgeEndLon, crossLat), projectLonLat(end.lon, end.lat)),
    ]);
  }

  return legs;
}

/** Stylized vector world geography and graticule in a 720x360 coordinate space. */
export function WorldGeography({ scale = 1 }: { readonly scale?: number }): ReactNode {
  return (
    <g aria-hidden>
      <g stroke="currentColor" strokeWidth={0.75 * scale} opacity="0.08">
        {gridLongitudes.map((lon) => {
          const { x } = projectLonLat(lon, 0);
          return <line key={`lon-${lon}`} x1={x} y1={0} x2={x} y2={mapHeight} />;
        })}
        {gridLatitudes.map((lat) => {
          const { y } = projectLonLat(0, lat);
          return <line key={`lat-${lat}`} x1={0} y1={y} x2={mapWidth} y2={y} />;
        })}
      </g>
      <g
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth={0.65 * scale}
        strokeOpacity="0.22"
      >
        {continentPaths.map((path, index) => (
          <path key={`land-${index}`} d={path} />
        ))}
      </g>
    </g>
  );
}
