import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { TranslationService } from '../../i18n/translation.service';

type State = 'idle' | 'sending' | 'sent' | 'failed';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }
    .narrow {
      max-inline-size: 36rem;
    }
    h2[tabindex='-1']:focus {
      outline: none;
    }
  `,
  template: `
    <header class="page-header">
      <div class="container">
        <h1>{{ 'auth.title' | t }}</h1>
        <p class="lead">{{ 'auth.lead' | t }}</p>
      </div>
    </header>

    <div class="container section narrow">
      @if (auth.signedIn()) {
        <p>{{ 'auth.alreadySignedIn' | t: { email: auth.email() ?? '' } }}</p>
        <a class="btn btn-primary" routerLink="/account">{{ 'nav.account' | t }}</a>
      } @else if (state() === 'sent') {
        <div role="status">
          <h2 #sentHeading tabindex="-1">{{ 'auth.sentTitle' | t }}</h2>
          <p>{{ 'auth.sentText' | t: { email: email.value } }}</p>
        </div>
        <button type="button" class="btn btn-quiet" (click)="restart()">
          {{ 'auth.differentEmail' | t }}
        </button>
      } @else {
        <form [formGroup]="form" (ngSubmit)="send()" novalidate>
          <div class="field">
            <label class="label" for="f-email">{{ 'auth.email' | t }}</label>
            <p class="hint" id="h-email">{{ 'auth.emailHint' | t }}</p>
            @if (error(); as msg) {
              <p class="error-message" id="e-email">{{ msg }}</p>
            }
            <input
              #emailInput
              id="f-email"
              class="input"
              type="email"
              autocomplete="email"
              spellcheck="false"
              formControlName="email"
              [attr.aria-invalid]="!!error()"
              [attr.aria-describedby]="'h-email' + (error() ? ' e-email' : '')"
            />
          </div>
          @if (state() === 'failed') {
            <p class="callout" role="alert">{{ 'auth.sendError' | t }}</p>
          }
          <button type="submit" class="btn btn-primary" [disabled]="state() === 'sending'">
            {{ (state() === 'sending' ? 'auth.sending' : 'auth.send') | t }}
          </button>
        </form>
      }
    </div>
  `,
})
export class LoginPage {
  protected readonly auth = inject(AuthService);
  private readonly i18n = inject(TranslationService);
  private readonly injector = inject(Injector);
  private readonly sentHeading = viewChild<ElementRef<HTMLElement>>('sentHeading');
  private readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('emailInput');

  /** Where to return after signing in, from `?next=` (set by the auth guard). */
  readonly next = input<string>();

  protected readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  protected readonly form = new FormGroup({ email: this.email });
  protected readonly state = signal<State>('idle');
  protected readonly error = signal<string | null>(null);

  protected async send(): Promise<void> {
    if (this.state() === 'sending') return;
    const errors = this.email.errors;
    if (errors) {
      this.error.set(
        this.i18n.t(errors['required'] ? 'auth.errors.required' : 'submit.errors.email'),
      );
      this.emailInput()?.nativeElement.focus();
      return;
    }
    this.error.set(null);
    this.state.set('sending');
    try {
      await this.auth.sendSignInLink(this.email.value.trim(), this.next());
      this.state.set('sent');
      afterNextRender(() => this.sentHeading()?.nativeElement.focus(), {
        injector: this.injector,
      });
    } catch {
      this.state.set('failed');
    }
  }

  protected restart(): void {
    this.state.set('idle');
    afterNextRender(() => this.emailInput()?.nativeElement.focus(), { injector: this.injector });
  }
}
