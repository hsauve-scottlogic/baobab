import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Header } from './header';
import { createFakeAuth, createFakeListingsApi, FakeAuth, provideFakes } from '../../testing/fakes';

describe('Header', () => {
  async function render(auth: FakeAuth) {
    TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([]), provideFakes(auth, createFakeListingsApi())],
    });
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }
  const orgLinks = (el: HTMLElement) =>
    Array.from(el.querySelectorAll('.org-links > *')).map((e) => e.textContent?.trim());

  it('offers sign in to visitors', async () => {
    const { el } = await render(createFakeAuth({ signedIn: false }));
    expect(orgLinks(el)).toEqual(['Organisation sign in', 'Add a listing']);
  });

  it('gives admins the same header as organisations', async () => {
    const { el } = await render(createFakeAuth({ admin: true }));
    expect(orgLinks(el)).toEqual(['My listings', 'Sign out', 'Add a listing']);
  });

  it('signs organisations out and returns to the home page', async () => {
    const auth = createFakeAuth();
    const signOut = vi.spyOn(auth, 'signOut').mockImplementation(async () => {
      auth.session.set(null);
      auth.profile.set(null);
    });
    const { fixture, el } = await render(auth);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    expect(orgLinks(el)).toEqual(['My listings', 'Sign out', 'Add a listing']);

    el.querySelector<HTMLButtonElement>('.sign-out')!.click();
    await fixture.whenStable();

    expect(signOut).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/');
    expect(orgLinks(el)).toEqual(['Organisation sign in', 'Add a listing']);
  });
});
