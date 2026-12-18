import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { Icon } from '../shared/icon';
import { LocationPicker } from '../shared/location-picker';
import { Logo } from '../shared/logo';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Icon, Logo, LocationPicker, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly menuOpen = signal(false);
  protected readonly auth = inject(AuthService);
  protected readonly signingOut = signal(false);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly signInLink = viewChild<ElementRef<HTMLAnchorElement>>('signInLink');

  protected readonly links = [
    { path: '/', key: 'nav.home', exact: true },
    { path: '/activities', key: 'nav.activities', exact: false },
    { path: '/volunteer', key: 'nav.volunteering', exact: false },
    { path: '/education', key: 'nav.education', exact: false },
    { path: '/information', key: 'nav.information', exact: false },
    { path: '/about', key: 'nav.about', exact: false },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  /** Signs out and goes to the home page, as the Sign out button on My listings does. */
  protected async signOut(): Promise<void> {
    if (this.signingOut()) return;
    this.signingOut.set(true);
    try {
      await this.auth.signOut();
      await this.router.navigateByUrl('/');
      // Already on the home page, there's no navigation to move focus; the button has gone, so
      // put focus on the sign-in link that replaced it.
      afterNextRender(
        () => {
          if (document.activeElement === document.body) this.signInLink()?.nativeElement.focus();
        },
        { injector: this.injector },
      );
    } finally {
      this.signingOut.set(false);
    }
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }
}
