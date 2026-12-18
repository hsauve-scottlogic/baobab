import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ListingsApi } from '../core/listings-api';
import { TranslatePipe } from '../i18n/translate.pipe';

/**
 * Admins only: how many listings are waiting, with links to the review queue and the admin list.
 * Renders nothing for everyone else, and only fetches the queue for admins.
 */
@Component({
  selector: 'app-admin-shortcuts',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
    .panel {
      padding: 1.5rem;
      background: var(--color-surface);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      border-inline-start: 6px solid var(--color-forest);
    }
    h2 {
      font-size: 1.3rem;
      margin-block-start: 0;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
  `,
  template: `
    @if (auth.isAdmin()) {
      <section class="panel" aria-labelledby="admin-shortcuts-title">
        <h2 id="admin-shortcuts-title">{{ 'adminShortcuts.title' | t }}</h2>
        <p>
          @switch (pendingCount()) {
            @case (null) {
              {{ 'adminShortcuts.text' | t }}
            }
            @case (0) {
              {{ 'adminShortcuts.none' | t }}
            }
            @case (1) {
              {{ 'adminShortcuts.one' | t }}
            }
            @default {
              {{ 'adminShortcuts.many' | t: { count: pendingCount() ?? 0 } }}
            }
          }
        </p>
        <div class="links">
          <a class="btn btn-primary" routerLink="/admin">{{ 'adminShortcuts.review' | t }}</a>
          <a class="btn btn-quiet" routerLink="/admin" fragment="team-heading">
            {{ 'adminShortcuts.manage' | t }}
          </a>
        </div>
      </section>
    }
  `,
})
export class AdminShortcuts {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ListingsApi);

  /** Listings waiting for review. Null until loaded (or if it can't load). */
  protected readonly pendingCount = signal<number | null>(null);

  constructor() {
    effect(() => {
      if (this.auth.isAdmin()) void this.load();
    });
  }

  private async load(): Promise<void> {
    try {
      this.pendingCount.set((await this.api.pending()).length);
    } catch {
      // Still links to the queue; it just doesn't say how many are waiting.
    }
  }
}
