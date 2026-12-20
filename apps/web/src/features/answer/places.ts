/** A point on Earth in decimal degrees. */
export interface LatLon {
  readonly lat: number;
  readonly lon: number;
}

/** A map stop or pin as the model wrote it: a name, maybe a Wikipedia title, maybe coordinates. */
export interface PlaceDraft {
  readonly name: string;
  readonly place?: string;
  readonly lat?: number;
  readonly lon?: number;
}

/** Coordinates found for each looked-up title: null when Wikidata had none, absent while still loading. */
export type ResolvedPlaces = ReadonlyMap<string, LatLon | null>;

function ownCoordinates(draft: PlaceDraft): LatLon | null {
  if (draft.lat === undefined || draft.lon === undefined) {
    return null;
  }
  return { lat: draft.lat, lon: draft.lon };
}

/** The Wikipedia title to look up for a draft: its place, else its name when it has no coordinates. */
export function placeQuery(draft: PlaceDraft): string | undefined {
  const place = draft.place?.trim();
  if (place) {
    return place;
  }
  return ownCoordinates(draft) ? undefined : draft.name.trim() || undefined;
}

/** Wikidata's coordinates for a draft when found, else the model's own, else null. */
export function locate(draft: PlaceDraft, resolved: ResolvedPlaces): LatLon | null {
  const query = placeQuery(draft);
  const found = query === undefined ? undefined : resolved.get(query);
  return found ?? ownCoordinates(draft);
}

/** Most titles one place lookup accepts; a map rarely has more stops than this. */
export const maxPlacesPerLookup = 24;

const minTitleLength = 2;
const maxTitleLength = 160;

/** Separates titles in one Wikipedia query, so no title may contain it. */
export const titleSeparator = "|";

/** Whether a title can be sent to the place lookup. */
export function isLookupTitle(title: string): boolean {
  return (
    title.length >= minTitleLength &&
    title.length <= maxTitleLength &&
    !title.includes(titleSeparator)
  );
}

/** Where a placed draft sits, and its index among all drafts so a pick survives others appearing. */
export interface PlacedPoint extends LatLon {
  readonly draftIndex: number;
}

/** Gives every draft its coordinates and drops the ones nothing can place. */
export function placeDrafts<TDraft extends PlaceDraft>(
  drafts: readonly TDraft[],
  resolved: ResolvedPlaces,
): readonly (TDraft & PlacedPoint)[] {
  return drafts.flatMap((draft, draftIndex) => {
    const point = locate(draft, resolved);
    return point ? [{ ...draft, ...point, draftIndex }] : [];
  });
}

/** Where the picked draft sits among the placed ones, or -1 when nothing is picked or it is not placed. */
export function placedIndexOf(
  placed: readonly { readonly draftIndex: number }[],
  pickedDraft: number | null,
): number {
  return pickedDraft === null ? -1 : placed.findIndex((item) => item.draftIndex === pickedDraft);
}
