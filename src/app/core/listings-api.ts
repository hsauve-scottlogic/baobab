import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { PostgrestError } from '@supabase/supabase-js';
import { map, Observable } from 'rxjs';
import { ListingRow, toListing, toRow } from './listing-mapper';
import { ListingInput, ListingType, ModeratedListing } from './models';
import { SITE } from './site';
import { SUPABASE } from './supabase';

/** `rate_limit`: the organisation already has the maximum number of listings waiting for review. */
export type ApiErrorCode = 'rate_limit' | 'not_found' | 'unknown';

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
  }
}

const COLUMNS =
  'id,type,title,organisation,description,category,region,venue,schedule,start_date,' +
  'end_date,cost,cost_note,link,contact_email,status,rejection_reason,created_at';

/**
 * Every read and write of listings. Row-level security in
 * `supabase/migrations/*_moderation.sql` decides what each user may see and change; this
 * service only asks.
 */
@Injectable({ providedIn: 'root' })
export class ListingsApi {
  private readonly http = inject(HttpClient);
  private readonly supabase = inject(SUPABASE);

  private async table() {
    return (await this.supabase()).from('listings');
  }

  /**
   * Public listings of one type. A plain request to Supabase's REST API, so visitors don't
   * download the Supabase SDK.
   */
  approved(type: ListingType): Observable<ModeratedListing[]> {
    return this.http
      .get<ListingRow[]>(`${SITE.supabase.url}/rest/v1/listings`, {
        params: { select: COLUMNS, status: 'eq.approved', type: `eq.${type}` },
        headers: { apikey: SITE.supabase.publishableKey },
      })
      .pipe(map((rows) => rows.map(toListing)));
  }

  /** The signed-in organisation's own listings, newest first. */
  async mine(ownerId: string): Promise<ModeratedListing[]> {
    const table = await this.table();
    const { data, error } = await table
      .select(COLUMNS)
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false })
      .overrideTypes<ListingRow[], { merge: false }>();
    return rows(data, error);
  }

  /** Admin review queue, oldest first. */
  async pending(): Promise<ModeratedListing[]> {
    const table = await this.table();
    const { data, error } = await table
      .select(COLUMNS)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .overrideTypes<ListingRow[], { merge: false }>();
    return rows(data, error);
  }

  async get(id: string): Promise<ModeratedListing> {
    const table = await this.table();
    const { data, error } = await table
      .select(COLUMNS)
      .eq('id', id)
      .maybeSingle()
      .overrideTypes<ListingRow, { merge: false }>();
    if (error) throw toApiError(error);
    if (!data) throw new ApiError('not_found', 'Listing not found');
    return toListing(data);
  }

  /** Returns the saved listing: `pending`, or `approved` for trusted organisations. */
  async create(listing: ListingInput): Promise<ModeratedListing> {
    const table = await this.table();
    const { data, error } = await table
      .insert(toRow(listing))
      .select(COLUMNS)
      .single()
      .overrideTypes<ListingRow, { merge: false }>();
    if (error) throw toApiError(error);
    return toListing(data);
  }

  /** Editing sends the listing back for review unless the organisation is trusted. */
  async update(id: string, listing: ListingInput): Promise<ModeratedListing> {
    const table = await this.table();
    const { data, error } = await table
      .update(toRow(listing))
      .eq('id', id)
      .select(COLUMNS)
      .maybeSingle()
      .overrideTypes<ListingRow, { merge: false }>();
    if (error) throw toApiError(error);
    if (!data) throw new ApiError('not_found', 'Listing not found');
    return toListing(data);
  }

  async approve(id: string): Promise<void> {
    await this.review(id, { status: 'approved', rejection_reason: null });
  }

  async reject(id: string, reason: string): Promise<void> {
    await this.review(id, { status: 'rejected', rejection_reason: reason.trim() || null });
  }

  private async review(
    id: string,
    change: Pick<ListingRow, 'status' | 'rejection_reason'>,
  ): Promise<void> {
    const table = await this.table();
    const { data, error } = await table.update(change).eq('id', id).select('id');
    if (error) throw toApiError(error);
    // RLS hides rows the user may not change, so "nothing updated" means not allowed or gone.
    if (!data?.length) throw new ApiError('not_found', 'Listing not found');
  }
}

function rows(data: ListingRow[] | null, error: PostgrestError | null): ModeratedListing[] {
  if (error) throw toApiError(error);
  return (data ?? []).map(toListing);
}

function toApiError(error: PostgrestError): ApiError {
  // Raised by the moderate_listing() trigger with hint 'rate_limit'.
  if (error.hint === 'rate_limit') return new ApiError('rate_limit', error.message);
  return new ApiError('unknown', error.message);
}
