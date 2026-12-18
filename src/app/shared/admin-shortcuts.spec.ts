import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminShortcuts } from './admin-shortcuts';
import {
  createFakeAuth,
  createFakeListingsApi,
  FakeAuth,
  FakeListingsApi,
  moderated,
  provideFakes,
} from '../../testing/fakes';

describe('AdminShortcuts', () => {
  let api: FakeListingsApi;

  async function render(auth: FakeAuth) {
    TestBed.configureTestingModule({
      imports: [AdminShortcuts],
      providers: [provideRouter([]), provideFakes(auth, api)],
    });
    const fixture = TestBed.createComponent(AdminShortcuts);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    api = createFakeListingsApi();
  });

  it('shows admins how many listings are waiting, with links', async () => {
    vi.spyOn(api, 'pending').mockResolvedValue([moderated({ id: 'a' }), moderated({ id: 'b' })]);
    const el = await render(createFakeAuth({ admin: true }));

    expect(el.textContent).toContain('2 listings are waiting for review');
    const links = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/admin', '/admin#team-heading']);
  });

  it('says when nothing is waiting', async () => {
    const el = await render(createFakeAuth({ admin: true }));
    expect(el.textContent).toContain('No listings are waiting for review');
  });

  it('shows nothing, and fetches nothing, for organisations', async () => {
    const pending = vi.spyOn(api, 'pending');
    const el = await render(createFakeAuth());
    expect(el.querySelector('section')).toBeNull();
    expect(pending).not.toHaveBeenCalled();
  });
});
