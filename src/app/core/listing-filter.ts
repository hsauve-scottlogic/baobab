import { Cost, Listing, UK_WIDE } from './models';

export interface ListingFilters {
  regionId: string | null;
  category: string | null;
  cost: Cost | null;
  query: string;
}

export const EMPTY_FILTERS: Omit<ListingFilters, 'regionId'> = {
  category: null,
  cost: null,
  query: '',
};

/** Region match: a chosen area shows its own listings plus UK-wide ones. No area shows everything. */
export function inRegion(itemRegion: string, regionId: string | null): boolean {
  return !regionId || itemRegion === regionId || itemRegion === UK_WIDE;
}

/** Filters out expired listings, applies the user's filters and sorts by start date, then title. */
export function filterListings(
  listings: readonly Listing[],
  filters: ListingFilters,
  today: Date = new Date(),
): Listing[] {
  const todayIso = toIsoDate(today);
  const terms = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  return listings
    .filter((l) => !l.endDate || l.endDate >= todayIso)
    .filter((l) => inRegion(l.region, filters.regionId))
    .filter((l) => !filters.category || l.category === filters.category)
    .filter((l) => !filters.cost || l.cost === filters.cost)
    .filter((l) => {
      if (!terms.length) return true;
      const haystack = [l.title, l.organisation, l.description, l.venue ?? '']
        .join(' ')
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    })
    .sort(
      (a, b) =>
        (a.startDate ?? '9999').localeCompare(b.startDate ?? '9999') ||
        a.title.localeCompare(b.title),
    );
}

export function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
