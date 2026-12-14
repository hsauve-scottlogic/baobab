import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { InfoArticle, Listing, ListingType } from './models';

/**
 * Loads site content. In v1 this is static JSON in `public/data/`;
 * swap the URLs for a real API later without touching the pages.
 */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<unknown>>();

  listings(type: ListingType): Observable<Listing[]> {
    return this.load<Listing[]>(`data/${type}.json`);
  }

  information(): Observable<InfoArticle[]> {
    return this.load<InfoArticle[]>('data/information.json');
  }

  private load<T>(url: string): Observable<T> {
    let request = this.cache.get(url);
    if (!request) {
      request = this.http.get<T>(url).pipe(shareReplay(1));
      this.cache.set(url, request);
    }
    return request as Observable<T>;
  }
}
