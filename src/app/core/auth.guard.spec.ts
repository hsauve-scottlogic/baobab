import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { adminGuard, authGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { createFakeAuth, FakeAuthOptions } from '../../testing/fakes';

describe('auth guards', () => {
  function run(guard: typeof authGuard, auth: FakeAuthOptions, url = '/submit?type=education') {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: createFakeAuth(auth) }],
    });
    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    ) as Promise<boolean | UrlTree>;
  }

  const serialize = (result: boolean | UrlTree) =>
    typeof result === 'boolean' ? result : TestBed.inject(Router).serializeUrl(result);

  it('lets signed-in organisations through', async () => {
    expect(await run(authGuard, { signedIn: true })).toBe(true);
  });

  it('sends signed-out users to sign in, then back to where they were going', async () => {
    expect(serialize(await run(authGuard, { signedIn: false }))).toBe(
      '/login?next=%2Fsubmit%3Ftype%3Deducation',
    );
  });

  it('lets admins into the review queue', async () => {
    expect(await run(adminGuard, { admin: true }, '/admin')).toBe(true);
  });

  it('sends signed-in non-admins to their own listings', async () => {
    expect(serialize(await run(adminGuard, { admin: false }, '/admin'))).toBe('/account');
  });

  it('sends signed-out users from the review queue to sign in', async () => {
    expect(serialize(await run(adminGuard, { signedIn: false }, '/admin'))).toBe(
      '/login?next=%2Fadmin',
    );
  });
});
