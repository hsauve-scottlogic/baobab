import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslationService } from '../i18n/translation.service';
import { Listing, UK_WIDE } from '../core/models';
import { findRegion } from '../core/regions';
import { Icon } from './icon';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-listing-card',
  imports: [Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './listing-card.scss',
  template: `
    <article class="card" [class]="'theme-' + listing().type">
      <div class="tags">
        <span class="chip">{{ 'categories.' + listing().type + '.' + listing().category | t }}</span>
        <span class="badge" [class.badge-free]="listing().cost === 'free'">
          {{ (listing().cost === 'free' ? 'common.free' : 'common.lowCost') | t }}
        </span>
      </div>

      <h3 class="title">{{ listing().title }}</h3>
      <p class="org">{{ 'listing.organisedBy' | t: { organisation: listing().organisation } }}</p>

      <dl class="facts">
        <div>
          <dt><app-icon name="calendar" /><span class="visually-hidden">{{ 'listing.when' | t }}</span></dt>
          <dd>{{ listing().schedule }}</dd>
        </div>
        <div>
          <dt><app-icon name="pin" /><span class="visually-hidden">{{ 'listing.where' | t }}</span></dt>
          <dd>{{ place() }}</dd>
        </div>
        @if (listing().costNote) {
          <div>
            <dt><app-icon name="tag" /><span class="visually-hidden">{{ 'listing.cost' | t }}</span></dt>
            <dd>{{ listing().costNote }}</dd>
          </div>
        }
      </dl>

      <p class="description">{{ listing().description }}</p>

      @if (listing().link || listing().contactEmail) {
        <div class="actions">
          @if (listing().link; as link) {
            <a class="btn btn-theme" [href]="link" target="_blank" rel="noopener noreferrer">
              {{ 'common.findOutMore' | t }}
              <span class="visually-hidden">: {{ listing().title }} {{ 'common.opensInNewTab' | t }}</span>
              <app-icon name="external" />
            </a>
          }
          @if (listing().contactEmail; as email) {
            <a class="btn btn-quiet" [href]="'mailto:' + email">
              <app-icon name="mail" />
              {{ 'common.emailOrganiser' | t }}
              <span class="visually-hidden">: {{ listing().organisation }}</span>
            </a>
          }
        </div>
      }
    </article>
  `,
})
export class ListingCard {
  readonly listing = input.required<Listing>();

  private readonly i18n = inject(TranslationService);

  protected readonly place = computed(() => {
    const { venue, region } = this.listing();
    if (region === UK_WIDE) return venue || this.i18n.t('common.ukWide');
    return [venue, findRegion(region)?.name].filter(Boolean).join(', ');
  });
}
