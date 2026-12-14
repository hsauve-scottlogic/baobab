import { EMPTY_FILTERS, filterListings, inRegion } from './listing-filter';
import { Listing, UK_WIDE } from './models';

const base: Listing = {
  id: 'x',
  type: 'activities',
  title: 'Base',
  organisation: 'Org',
  description: 'Description',
  category: 'arts',
  region: 'london',
  schedule: 'Weekly',
  cost: 'free',
};

const make = (overrides: Partial<Listing>): Listing => ({ ...base, ...overrides });

const today = new Date(2026, 11, 14); // 14 December 2026

describe('inRegion', () => {
  it('matches everything when no region is chosen', () => {
    expect(inRegion('glasgow', null)).toBe(true);
  });

  it('matches the chosen region and UK-wide items only', () => {
    expect(inRegion('london', 'london')).toBe(true);
    expect(inRegion(UK_WIDE, 'london')).toBe(true);
    expect(inRegion('glasgow', 'london')).toBe(false);
  });
});

describe('filterListings', () => {
  const listings = [
    make({ id: 'london', title: 'Dance', region: 'london', category: 'arts' }),
    make({ id: 'glasgow', title: 'Swim', region: 'glasgow', category: 'sport' }),
    make({ id: 'online', title: 'Yoga', region: UK_WIDE, category: 'sport', cost: 'low-cost' }),
  ];

  it('shows local and UK-wide listings for a chosen region', () => {
    const ids = filterListings(listings, { ...EMPTY_FILTERS, regionId: 'london' }, today).map(
      (l) => l.id,
    );
    expect(ids).toEqual(['london', 'online']);
  });

  it('filters by category and cost together', () => {
    const result = filterListings(
      listings,
      { regionId: null, query: '', category: 'sport', cost: 'free' },
      today,
    );
    expect(result.map((l) => l.id)).toEqual(['glasgow']);
  });

  it('matches every search word, ignoring case, across title, organisation and description', () => {
    const items = [
      make({ id: 'a', title: 'Women’s swimming', description: 'Sunday mornings' }),
      make({ id: 'b', title: 'Football', description: 'Sunday afternoons' }),
    ];
    const result = filterListings(items, { ...EMPTY_FILTERS, regionId: null, query: ' SUNDAY swim ' }, today);
    expect(result.map((l) => l.id)).toEqual(['a']);
  });

  it('hides listings whose end date has passed but keeps ones ending today', () => {
    const items = [
      make({ id: 'past', endDate: '2026-12-13' }),
      make({ id: 'today', endDate: '2026-12-14' }),
      make({ id: 'ongoing' }),
    ];
    const ids = filterListings(items, { ...EMPTY_FILTERS, regionId: null }, today).map((l) => l.id);
    expect(ids).toEqual(['today', 'ongoing']);
  });

  it('sorts dated listings first by start date, then the rest by title', () => {
    const items = [
      make({ id: 'b', title: 'B' }),
      make({ id: 'later', title: 'Z', startDate: '2027-02-01' }),
      make({ id: 'a', title: 'A' }),
      make({ id: 'soon', title: 'Y', startDate: '2027-01-01' }),
    ];
    const ids = filterListings(items, { ...EMPTY_FILTERS, regionId: null }, today).map((l) => l.id);
    expect(ids).toEqual(['soon', 'later', 'a', 'b']);
  });
});
