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
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminError, AuthService } from '../../core/auth.service';
import { AdminUser } from '../../core/models';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { TranslationService } from '../../i18n/translation.service';

/**
 * Lists the admins and lets an admin add or remove one. The database functions in
 * `*_manage_admins.sql` check that the caller is an admin and stop them removing themselves.
 */
@Component({
  selector: 'app-admin-team',
  imports: [ReactiveFormsModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-team.html',
  styleUrl: './admin-team.scss',
})
export class AdminTeam implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly i18n = inject(TranslationService);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('teamHeading');
  private readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('emailInput');
  private readonly confirmButton = viewChild<ElementRef<HTMLButtonElement>>('confirmRemove');

  protected readonly admins = signal<AdminUser[] | null>(null);
  protected readonly loadError = signal(false);
  protected readonly busy = signal(false);
  /** Announced to screen readers after each change. */
  protected readonly message = signal('');
  /** Problem with the email typed in the add form. */
  protected readonly fieldError = signal<string | null>(null);
  protected readonly actionError = signal(false);
  /** The admin whose removal is waiting for confirmation. */
  protected readonly removingId = signal<string | null>(null);

  protected readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  protected readonly form = new FormGroup({ email: this.email });

  async ngOnInit(): Promise<void> {
    try {
      this.admins.set(await this.auth.admins());
    } catch {
      this.loadError.set(true);
    }
  }

  protected async add(): Promise<void> {
    if (this.busy()) return;
    const errors = this.email.errors;
    if (errors) {
      this.fieldError.set(
        this.i18n.t(errors['required'] ? 'admin.team.required' : 'submit.errors.email'),
      );
      this.emailInput()?.nativeElement.focus();
      return;
    }
    const email = this.email.value.trim();
    if (this.admins()?.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
      this.fieldError.set(this.i18n.t('admin.team.alreadyAdmin', { email }));
      this.emailInput()?.nativeElement.focus();
      return;
    }
    this.fieldError.set(null);
    await this.change(
      () => this.auth.setAdmin(email, true),
      this.i18n.t('admin.team.added', { email }),
      () => this.form.reset(),
    );
  }

  protected startRemove(admin: AdminUser): void {
    this.removingId.set(admin.id);
    afterNextRender(() => this.confirmButton()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected cancelRemove(): void {
    this.removingId.set(null);
  }

  protected async remove(admin: AdminUser): Promise<void> {
    if (this.busy()) return;
    await this.change(
      () => this.auth.setAdmin(admin.email, false),
      this.i18n.t('admin.team.removed', { email: admin.email }),
    );
  }

  private async change(
    action: () => Promise<void>,
    done: string,
    after?: () => void,
  ): Promise<void> {
    this.busy.set(true);
    this.actionError.set(false);
    this.message.set('');
    try {
      await action();
      this.admins.set(await this.auth.admins());
      this.removingId.set(null);
      after?.();
      this.message.set(done);
      // The list has changed under the user's focus; move it somewhere stable.
      afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
    } catch (e) {
      if (e instanceof AdminError && e.code === 'not_found') {
        this.fieldError.set(this.i18n.t('admin.team.notFound'));
        afterNextRender(() => this.emailInput()?.nativeElement.focus(), {
          injector: this.injector,
        });
      } else {
        this.actionError.set(true);
      }
    } finally {
      this.busy.set(false);
    }
  }
}
