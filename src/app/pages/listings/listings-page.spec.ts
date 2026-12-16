import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LocationService } from '../../core/location.service';
import { Listing } from '../../core/models';
import { ListingsPage } from './listings-page';
import { createFakeAuth, createFakeListingsApi, provideFakes } from '../../../testing/fakes';

const listing = (id: string, region: string, title: string): Listing => ({
  id,
  type: 'activities',
  title,
  organisation: 'Org',
  description: 'Description',
  category: 'arts',
  region,
  schedule: 'Weekly',
  cost: 'free',
});

describe('ListingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [ListingsPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideFakes(
          createFakeAuth({ signedIn: false }),
          createFakeListingsApi([
            listing('1', 'london', 'Dance in London'),
            listing('2', 'glasgow', 'Swim in Glasgow'),
            listing('3', 'uk-wide', 'Online yoga'),
          ]),
        ),
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(ListingsPage);
    fixture.componentRef.setInput('type', 'activities');
    await fixture.whenStable();
    return fixture;
  }

  const titles = (el: HTMLElement) =>
    Array.from(el.querySelectorAll('app-listing-card h3')).map((h) => h.textContent?.trim());

  it('shows every listing when no area is chosen', async () => {
    const fixture = await render();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Activities');
    expect(titles(el)).toHaveLength(3);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('3 listings');
  });

  it('narrows to the chosen area plus UK-wide listings', async () => {
    const fixture = await render();
    TestBed.inject(LocationService).setRegion('glasgow');
    await fixture.whenStable();
    expect(titles(fixture.nativeElement)).toEqual(['Online yoga', 'Swim in Glasgow']);
  });

  it('filters as the user types a search', async () => {
    const fixture = await render();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '#filter-query',
    )!;
    input.value = 'dance';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(titles(fixture.nativeElement)).toEqual(['Dance in London']);
  });
});
