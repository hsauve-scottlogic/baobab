import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Organisation pages: send signed-out users to sign in, then back here. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ready();
  return auth.signedIn() || router.createUrlTree(['/login'], { queryParams: { next: state.url } });
};

/** Review queue. Hides the page only; the database refuses non-admins on its own. */
export const adminGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ready();
  if (auth.isAdmin()) return true;
  return auth.signedIn()
    ? router.createUrlTree(['/account'])
    : router.createUrlTree(['/login'], { queryParams: { next: state.url } });
};
