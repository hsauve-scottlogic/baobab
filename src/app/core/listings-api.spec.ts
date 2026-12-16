import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ListingsApi } from './listings-api';
import { SITE } from './site';
import { SUPABASE } from './supabase';

describe('ListingsApi.approved', () => {
  it('asks the REST API for approved listings of one type, without loading the SDK', async () => {
    const loadSdk = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SUPABASE, useValue: loadSdk },
      ],
    });
    const result = firstValueFrom(TestBed.inject(ListingsApi).approved('volunteering'));

    const req = TestBed.inject(HttpTestingController).expectOne(
      (r) => r.url === `${SITE.supabase.url}/rest/v1/listings`,
    );
    expect(req.request.params.get('status')).toBe('eq.approved');
    expect(req.request.params.get('type')).toBe('eq.volunteering');
    expect(req.request.headers.get('apikey')).toBe(SITE.supabase.publishableKey);
    req.flush([
      {
        id: '1',
        type: 'volunteering',
        title: 'Garden helpers',
        organisation: 'Green Space',
        description: 'Help in the garden.',
        category: 'environment',
        region: 'leeds',
        venue: null,
        schedule: 'Saturdays',
        start_date: null,
        end_date: null,
        cost: 'free',
        cost_note: null,
        link: null,
        contact_email: 'g@example.org',
        status: 'approved',
        rejection_reason: null,
        created_at: '2026-12-01T00:00:00Z',
      },
    ]);

    const listings = await result;
    expect(listings.map((l) => [l.title, l.contactEmail, l.venue])).toEqual([
      ['Garden helpers', 'g@example.org', undefined],
    ]);
    expect(loadSdk).not.toHaveBeenCalled();
  });
});
