import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AccountPage } from './account-page';
import {
  createFakeAuth,
  createFakeListingsApi,
  FakeAuth,
  FakeListingsApi,
  moderated,
  provideFakes,
} from '../../../testing/fakes';

describe('AccountPage', () => {
  let api: FakeListingsApi;
  let auth: FakeAuth;

  async function render() {
    TestBed.configureTestingModule({
      imports: [AccountPage],
      providers: [provideRouter([]), provideFakes(auth, api)],
    });
    const fixture = TestBed.createComponent(AccountPage);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => {
    auth = createFakeAuth({ organisationName: 'Riverside' });
    api = createFakeListingsApi();
  });

  it("shows the organisation's listings with their review status", async () => {
    vi.spyOn(api, 'mine').mockResolvedValue([
      moderated({ id: '1', title: 'Swim', status: 'pending' }),
      moderated({ id: '2', title: 'Dance', status: 'approved' }),
      moderated({ id: '3', title: 'Trip', status: 'rejected', rejectionReason: 'Not free' }),
    ]);
    const { el } = await render();

    const items = Array.from(el.querySelectorAll('.item'));
    expect(items.map((i) => i.querySelector('.status')?.textContent?.trim())).toEqual([
      'Waiting for review',
      'Live',
      'Not approved',
    ]);
    expect(items[2].textContent).toContain('Reason: Not free');
    expect(api.mine).toHaveBeenCalledWith('user-1');
  });

  it('shows admins the admin shortcuts', async () => {
    auth = createFakeAuth({ admin: true });
    const { el } = await render();
    expect(el.querySelector('app-admin-shortcuts a[href="/admin"]')).not.toBeNull();
  });

  it('saves the organisation name', async () => {
    const update = vi.spyOn(auth, 'updateOrganisationName');
    const { fixture, el } = await render();
    const input = el.querySelector<HTMLInputElement>('#f-orgName')!;
    expect(input.value).toBe('Riverside');

    input.value = 'Riverside Centre';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('form button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(update).toHaveBeenCalledWith('Riverside Centre');
    expect(el.querySelector('.save-status')?.textContent).toContain('Saved');
  });
});
