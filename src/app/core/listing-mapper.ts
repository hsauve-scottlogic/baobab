import { Cost, ListingInput, ListingStatus, ListingType, ModeratedListing } from './models';

/** A row of `public.listings`, as Supabase returns it. */
export interface ListingRow {
  id: string;
  type: ListingType;
  title: string;
  organisation: string;
  description: string;
  category: string;
  region: string;
  venue: string | null;
  schedule: string;
  start_date: string | null;
  end_date: string | null;
  cost: Cost;
  cost_note: string | null;
  link: string | null;
  contact_email: string | null;
  status: ListingStatus;
  rejection_reason: string | null;
  created_at: string;
}

/** The columns organisations may write. Owner, status and timestamps are set by the database. */
export type ListingWrite = Omit<ListingRow, 'id' | 'status' | 'rejection_reason' | 'created_at'>;

export function toListing(row: ListingRow): ModeratedListing {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    organisation: row.organisation,
    description: row.description,
    category: row.category,
    region: row.region,
    venue: row.venue ?? undefined,
    schedule: row.schedule,
    startDate: row.start_date ?? undefined,
    endDate: row.end_date ?? undefined,
    cost: row.cost,
    costNote: row.cost_note ?? undefined,
    link: row.link ?? undefined,
    contactEmail: row.contact_email ?? undefined,
    status: row.status,
    rejectionReason: row.rejection_reason ?? undefined,
    createdAt: row.created_at,
  };
}

/** Optional fields are sent as null so that clearing a field on edit clears it in the database. */
export function toRow(listing: ListingInput): ListingWrite {
  return {
    type: listing.type,
    title: listing.title,
    organisation: listing.organisation,
    description: listing.description,
    category: listing.category,
    region: listing.region,
    venue: listing.venue ?? null,
    schedule: listing.schedule,
    start_date: listing.startDate ?? null,
    end_date: listing.endDate ?? null,
    cost: listing.cost,
    cost_note: listing.costNote ?? null,
    link: listing.link ?? null,
    contact_email: listing.contactEmail ?? null,
  };
}
