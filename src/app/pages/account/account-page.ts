import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ListingsApi } from '../../core/listings-api';
import { ModeratedListing } from '../../core/models';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { AdminShortcuts } from '../../shared/admin-shortcuts';

type SaveState = 'idle' | 'saving' | 'saved' | 'failed';

@Component({
  selector: 'app-account-page',
  imports: [AdminShortcuts, DatePipe, ReactiveFormsModule, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './account-page.html',
  styleUrl: './account-page.scss',
})
export class AccountPage {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ListingsApi);
  private readonly router = inject(Router);

  protected readonly listings = signal<ModeratedListing[] | null>(null);
  protected readonly loadError = signal(false);

  protected readonly orgName = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(120)],
  });
  protected readonly orgForm = new FormGroup({ orgName: this.orgName });
  protected readonly saveState = signal<SaveState>('idle');

  protected readonly trusted = computed(() => this.auth.profile()?.trusted ?? false);

  constructor() {
    // The profile can arrive after the page opens (straight after a magic link).
    effect(() => {
      const profile = this.auth.profile();
      if (profile && !this.orgName.dirty) this.orgName.setValue(profile.organisationName);
    });
    effect(() => {
      const userId = this.auth.session()?.user.id;
      if (userId) void this.load(userId);
    });
  }

  private async load(userId: string): Promise<void> {
    try {
      this.listings.set(await this.api.mine(userId));
      this.loadError.set(false);
    } catch {
      this.loadError.set(true);
    }
  }

  protected async saveOrgName(): Promise<void> {
    if (this.orgName.invalid || this.saveState() === 'saving') return;
    this.saveState.set('saving');
    try {
      await this.auth.updateOrganisationName(this.orgName.value);
      this.orgName.markAsPristine();
      this.saveState.set('saved');
    } catch {
      this.saveState.set('failed');
    }
  }

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl('/');
  }
}
