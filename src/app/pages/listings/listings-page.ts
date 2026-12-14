import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { ContentService } from '../../core/content.service';
import { filterListings } from '../../core/listing-filter';
import { LocationService } from '../../core/location.service';
import { Cost, Listing, ListingType } from '../../core/models';
import { SECTIONS } from '../../core/sections';
import { Icon } from '../../shared/icon';
import { ListingCard } from '../../shared/listing-card';
import { TranslatePipe } from '../../i18n/translate.pipe';

interface LoadState {
  items: Listing[];
  error: boolean;
}

/** One page component serves Activities, Volunteer and Education; the route passes `type`. */
@Component({
  selector: 'app-listings-page',
  imports: [RouterLink, Icon, ListingCard, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'theme-' + type()" },
  templateUrl: './listings-page.html',
  styleUrl: './listings-page.scss',
})
export class ListingsPage {
  private readonly content = inject(ContentService);
  protected readonly location = inject(LocationService);

  /** Bound from route data. */
  readonly type = input.required<ListingType>();

  protected readonly section = computed(() => SECTIONS[this.type()]);

  protected readonly query = signal('');
  protected readonly category = signal<string | null>(null);
  protected readonly cost = signal<Cost | null>(null);

  private readonly state = toSignal(
    toObservable(this.type).pipe(
      switchMap((type) =>
        this.content.listings(type).pipe(
          map((items): LoadState => ({ items, error: false })),
          catchError(() => of<LoadState>({ items: [], error: true })),
        ),
      ),
    ),
  );

  protected readonly loading = computed(() => this.state() === undefined);
  protected readonly error = computed(() => this.state()?.error ?? false);

  protected readonly results = computed(() =>
    filterListings(this.state()?.items ?? [], {
      regionId: this.location.regionId(),
      category: this.category(),
      cost: this.cost(),
      query: this.query(),
    }),
  );

  protected readonly hasFilters = computed(
    () => !!this.query().trim() || !!this.category() || !!this.cost(),
  );

  protected onCategory(event: Event): void {
    this.category.set((event.target as HTMLSelectElement).value || null);
  }

  protected onCost(event: Event): void {
    this.cost.set(((event.target as HTMLSelectElement).value || null) as Cost | null);
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected clearFilters(): void {
    this.query.set('');
    this.category.set(null);
    this.cost.set(null);
  }

  protected showAllUk(): void {
    this.clearFilters();
    this.location.setRegion(null);
  }
}
