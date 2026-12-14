export type ListingType = 'activities' | 'volunteering' | 'education';

export type Cost = 'free' | 'low-cost';

/** Region id used for listings that apply everywhere (national schemes, online sessions). */
export const UK_WIDE = 'uk-wide';

export interface Region {
  id: string;
  name: string;
  nation: 'England' | 'Scotland' | 'Wales' | 'Northern Ireland';
}

export interface Listing {
  id: string;
  type: ListingType;
  title: string;
  organisation: string;
  description: string;
  /** Category id; labels live in the translation file under `categories.<type>.<id>`. */
  category: string;
  /** A region id from REGIONS, or UK_WIDE. */
  region: string;
  venue?: string;
  /** Human-readable timing, e.g. "Every Tuesday, 6pm to 7:30pm". */
  schedule: string;
  /** ISO date (yyyy-mm-dd) used for sorting. Omit for ongoing listings. */
  startDate?: string;
  /** ISO date (yyyy-mm-dd) after which the listing is hidden. */
  endDate?: string;
  cost: Cost;
  costNote?: string;
  link?: string;
  contactEmail?: string;
}

export type InfoCategory = 'legal' | 'housing' | 'rights' | 'health' | 'money';

export interface InfoSource {
  label: string;
  url: string;
}

export interface InfoArticle {
  id: string;
  category: InfoCategory;
  title: string;
  summary: string;
  body: string[];
  region: string;
  /** ISO date the content was last checked. */
  updated: string;
  /** Shown on the home page under "Important updates". */
  highlight?: boolean;
  sources: InfoSource[];
}
