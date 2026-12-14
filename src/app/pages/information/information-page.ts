import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ContentService } from '../../core/content.service';
import { inRegion } from '../../core/listing-filter';
import { LocationService } from '../../core/location.service';
import { InfoArticle, InfoCategory, UK_WIDE } from '../../core/models';
import { findRegion } from '../../core/regions';
import { Icon } from '../../shared/icon';
import { TranslatePipe } from '../../i18n/translate.pipe';

const CATEGORIES: InfoCategory[] = ['legal', 'housing', 'rights', 'health', 'money'];

@Component({
  selector: 'app-information-page',
  imports: [DatePipe, Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'theme-information' },
  templateUrl: './information-page.html',
  styleUrl: './information-page.scss',
})
export class InformationPage {
  protected readonly location = inject(LocationService);
  protected readonly categories = CATEGORIES;
  protected readonly selected = signal<InfoCategory | null>(null);

  /** Opens the article a link points to, e.g. /information#asylum-support. */
  protected readonly fragment = toSignal(inject(ActivatedRoute).fragment);

  private readonly state = toSignal(
    inject(ContentService)
      .information()
      .pipe(
        map((items) => ({ items, error: false })),
        catchError(() => of({ items: [] as InfoArticle[], error: true })),
      ),
  );

  protected readonly loading = computed(() => this.state() === undefined);
  protected readonly error = computed(() => this.state()?.error ?? false);

  protected readonly articles = computed(() =>
    (this.state()?.items ?? [])
      .filter((a) => inRegion(a.region, this.location.regionId()))
      .filter((a) => !this.selected() || a.category === this.selected())
      .sort((a, b) => b.updated.localeCompare(a.updated)),
  );

  protected regionName(id: string): string | null {
    return id === UK_WIDE ? null : (findRegion(id)?.name ?? null);
  }
}
