/** Metadata for one precomputed historical border GeoJSON snapshot. */
export interface BorderSnapshotMeta {
  readonly year: number;
  readonly label: string;
  readonly file: string;
  readonly featureCount: number;
}

/** Index describing all available precomputed historical border snapshots. */
export interface BorderIndex {
  readonly source: string;
  readonly license: string;
  readonly snapshots: readonly BorderSnapshotMeta[];
}

/** Formats an integer year (negative for BCE) as a short historical label. */
export function formatBorderYear(year: number): string {
  const rounded = Math.round(year);
  if (rounded < 0) {
    return `${Math.abs(rounded)} BC`;
  }
  if (rounded === 0) {
    return "1 AD";
  }
  if (rounded < 1000) {
    return `${rounded} AD`;
  }
  return String(rounded);
}

/** Selects the snapshot whose year is closest to the target integer year. */
export function selectBorderSnapshot(
  index: BorderIndex,
  targetYear: number,
): BorderSnapshotMeta | null {
  if (index.snapshots.length === 0) {
    return null;
  }
  let best: BorderSnapshotMeta | null = null;
  let bestDistance = Infinity;
  for (const snapshot of index.snapshots) {
    const distance = Math.abs(snapshot.year - targetYear);
    if (
      distance < bestDistance ||
      (distance === bestDistance && best !== null && snapshot.year < best.year)
    ) {
      best = snapshot;
      bestDistance = distance;
    }
  }
  return best;
}

/** Returns all snapshot years falling within an inclusive start-to-end range, or the nearest pair if none do. */
export function selectBorderRange(
  index: BorderIndex,
  startYear: number,
  endYear: number,
): readonly BorderSnapshotMeta[] {
  const minYear = Math.min(startYear, endYear);
  const maxYear = Math.max(startYear, endYear);
  const inRange = index.snapshots.filter(
    (snapshot) => snapshot.year >= minYear && snapshot.year <= maxYear,
  );
  if (inRange.length >= 2) {
    return inRange;
  }
  const first = selectBorderSnapshot(index, minYear);
  const last = selectBorderSnapshot(index, maxYear);
  if (!first) {
    return [];
  }
  if (!last || first.year === last.year) {
    return [first];
  }
  return [first, last];
}
