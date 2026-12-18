export type ListingType = 'activities' | 'volunteering' | 'education';

export type Cost = 'free' | 'low-cost';

/** Moderation state. Only `approved` listings are public. */
export type ListingStatus = 'pending' | 'approved' | 'rejected';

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

/** The fields an organisation fills in; everything else is set by the database. */
export type ListingInput = Omit<Listing, 'id'>;

/** A listing as its owner or an admin sees it, with its moderation state. */
export interface ModeratedListing extends Listing {
  status: ListingStatus;
  /** Shown to the owner when an admin rejects the listing. */
  rejectionReason?: string;
  /** ISO timestamp. */
  createdAt: string;
}

export type Role = 'submitter' | 'admin';

/** A signed-in organisation's account. */
export interface Profile {
  id: string;
  organisationName: string;
  role: Role;
  /** Trusted organisations' listings are published without review. */
  trusted: boolean;
}

/** Someone with the admin role, as shown on the admin page. */
export interface AdminUser {
  id: string;
  email: string;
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
