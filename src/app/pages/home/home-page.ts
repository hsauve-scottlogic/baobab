import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ContentService } from '../../core/content.service';
import { EMPTY_FILTERS, filterListings, inRegion } from '../../core/listing-filter';
import { LocationService } from '../../core/location.service';
import { SECTIONS } from '../../core/sections';
import { AdminShortcuts } from '../../shared/admin-shortcuts';
import { Icon, IconName } from '../../shared/icon';
import { ListingCard } from '../../shared/listing-card';
import { LocationPicker } from '../../shared/location-picker';
import { Logo } from '../../shared/logo';
import { TranslatePipe } from '../../i18n/translate.pipe';

interface Tile {
  key: string;
  path: string;
  icon: IconName;
}

@Component({
  selector: 'app-home-page',
  imports: [
    AdminShortcuts,
    DatePipe,
    RouterLink,
    Icon,
    ListingCard,
    LocationPicker,
    Logo,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  private readonly content = inject(ContentService);
  protected readonly location = inject(LocationService);
  /** Only to show admins their shortcuts; visitors never load the Supabase SDK for this. */
  protected readonly auth = inject(AuthService);

  protected readonly tiles: Tile[] = [
    ...Object.values(SECTIONS).map((s) => ({ key: s.type, path: s.path, icon: s.icon })),
    { key: 'information', path: '/information', icon: 'info' },
  ];

  private readonly activities = toSignal(
    this.content.listings('activities').pipe(catchError(() => of([]))),
    { initialValue: [] },
  );
  private readonly articles = toSignal(this.content.information().pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  protected readonly upcoming = computed(() =>
    filterListings(this.activities(), {
      ...EMPTY_FILTERS,
      regionId: this.location.regionId(),
    }).slice(0, 3),
  );

  protected readonly highlights = computed(() =>
    this.articles()
      .filter((a) => a.highlight && inRegion(a.region, this.location.regionId()))
      .slice(0, 3),
  );
}
