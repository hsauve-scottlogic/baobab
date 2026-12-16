import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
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

  protected readonly links = [
    { path: '/', key: 'nav.home', exact: true },
    { path: '/activities', key: 'nav.activities', exact: false },
    { path: '/volunteer', key: 'nav.volunteering', exact: false },
    { path: '/education', key: 'nav.education', exact: false },
    { path: '/information', key: 'nav.information', exact: false },
    { path: '/about', key: 'nav.about', exact: false },
  ];

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }
}
