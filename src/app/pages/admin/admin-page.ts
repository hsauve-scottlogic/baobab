import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ContentService } from '../../core/content.service';
import { ListingsApi } from '../../core/listings-api';
import { ModeratedListing } from '../../core/models';
import { ListingCard } from '../../shared/listing-card';
import { AdminTeam } from './admin-team';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { TranslationService } from '../../i18n/translation.service';

/** Admins approve or reject pending listings, oldest first. */
@Component({
  selector: 'app-admin-page',
  imports: [AdminTeam, DatePipe, FormsModule, ListingCard, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.scss',
})
export class AdminPage implements OnInit {
  private readonly api = inject(ListingsApi);
  private readonly content = inject(ContentService);
  private readonly i18n = inject(TranslationService);
  private readonly injector = inject(Injector);
  private readonly route = inject(ActivatedRoute);
  private readonly reasonField = viewChild<ElementRef<HTMLTextAreaElement>>('reasonField');
  private readonly queueHeading = viewChild<ElementRef<HTMLElement>>('queueHeading');

  protected readonly queue = signal<ModeratedListing[] | null>(null);
  protected readonly loadError = signal(false);
  /** Announced to screen readers after each action. */
  protected readonly message = signal('');
  protected readonly actionError = signal(false);
  protected readonly busyId = signal<string | null>(null);
  /** The listing whose reject form is open. */
  protected readonly rejectingId = signal<string | null>(null);
  protected reason = '';

  async ngOnInit(): Promise<void> {
    try {
      this.queue.set(await this.api.pending());
    } catch {
      this.loadError.set(true);
    }
    // "Manage admins" links to #team-heading. The router scrolls there straight away, before the
    // queue above has loaded and pushed it down, so go there again now.
    if (this.route.snapshot.fragment === 'team-heading') {
      afterNextRender(() => document.getElementById('team-heading')?.focus(), {
        injector: this.injector,
      });
    }
  }

  protected async approve(listing: ModeratedListing): Promise<void> {
    await this.act(listing, () => this.api.approve(listing.id), 'admin.approved');
  }

  protected startReject(listing: ModeratedListing): void {
    this.reason = '';
    this.rejectingId.set(listing.id);
    afterNextRender(() => this.reasonField()?.nativeElement.focus(), { injector: this.injector });
  }

  protected cancelReject(): void {
    this.rejectingId.set(null);
  }

  protected async reject(listing: ModeratedListing): Promise<void> {
    const reason = this.reason;
    await this.act(listing, () => this.api.reject(listing.id, reason), 'admin.rejected');
  }

  private async act(
    listing: ModeratedListing,
    action: () => Promise<void>,
    doneKey: string,
  ): Promise<void> {
    if (this.busyId()) return;
    this.busyId.set(listing.id);
    this.actionError.set(false);
    try {
      await action();
      this.queue.update((items) => items?.filter((l) => l.id !== listing.id) ?? null);
      this.rejectingId.set(null);
      this.content.clearListings();
      this.message.set(this.i18n.t(doneKey, { title: listing.title }));
      // The reviewed card has gone; move focus somewhere stable rather than losing it.
      afterNextRender(() => this.queueHeading()?.nativeElement.focus(), {
        injector: this.injector,
      });
    } catch {
      this.actionError.set(true);
    } finally {
      this.busyId.set(null);
    }
  }
}
