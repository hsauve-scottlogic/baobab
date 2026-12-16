import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { ListingsApi } from './listings-api';
import { InfoArticle, Listing, ListingType } from './models';

/**
 * Loads public site content. Listings come from the database (approved only); information
 * articles are still static JSON in `public/data/`.
 */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ListingsApi);
  private readonly cache = new Map<string, Observable<unknown>>();

  listings(type: ListingType): Observable<Listing[]> {
    return this.cached(`listings:${type}`, () => this.api.approved(type));
  }

  information(): Observable<InfoArticle[]> {
    return this.cached('information', () => this.http.get<InfoArticle[]>('data/information.json'));
  }

  /** Forget loaded listings, e.g. after a trusted organisation publishes one. */
  clearListings(): void {
    for (const key of this.cache.keys()) if (key.startsWith('listings:')) this.cache.delete(key);
  }

  private cached<T>(key: string, load: () => Observable<T>): Observable<T> {
    let request = this.cache.get(key);
    if (!request) {
      request = load().pipe(shareReplay(1));
      this.cache.set(key, request);
    }
    return request as Observable<T>;
  }
}
