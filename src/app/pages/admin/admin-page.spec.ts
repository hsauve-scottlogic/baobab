import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { AdminPage } from './admin-page';
import {
  createFakeAuth,
  createFakeListingsApi,
  FakeListingsApi,
  moderated,
  provideFakes,
} from '../../../testing/fakes';

describe('AdminPage', () => {
  let api: FakeListingsApi;

  async function render() {
    TestBed.configureTestingModule({
      imports: [AdminPage],
      providers: [provideRouter([]), provideFakes(createFakeAuth({ admin: true }), api)],
    });
    const fixture = TestBed.createComponent(AdminPage);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  const button = (el: HTMLElement, text: string) =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes(text),
    )!;
  const titles = (el: HTMLElement) =>
    Array.from(el.querySelectorAll('app-listing-card h3')).map((h) => h.textContent?.trim());

  beforeEach(() => {
    api = createFakeListingsApi();
    vi.spyOn(api, 'pending').mockResolvedValue([
      moderated({ id: 'a', title: 'Dance class' }),
      moderated({ id: 'b', title: 'Cinema tickets' }),
    ]);
  });

  it('shows the pending listings', async () => {
    const { el } = await render();
    expect(el.querySelector('h2')?.textContent).toContain('2 listings waiting');
    expect(titles(el)).toEqual(['Dance class', 'Cinema tickets']);
  });

  it('approves a listing and removes it from the queue', async () => {
    const approve = vi.spyOn(api, 'approve');
    const { fixture, el } = await render();

    button(el, 'Approve').click();
    await fixture.whenStable();

    expect(approve).toHaveBeenCalledWith('a');
    expect(titles(el)).toEqual(['Cinema tickets']);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Approved “Dance class”');
  });

  it('rejects a listing with a reason', async () => {
    const reject = vi.spyOn(api, 'reject');
    const { fixture, el } = await render();

    button(el, 'Reject').click();
    await fixture.whenStable();
    const reason = el.querySelector<HTMLTextAreaElement>('textarea')!;
    expect(document.activeElement).toBe(reason);
    reason.value = 'This is not free';
    reason.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    button(el, 'Reject listing').click();
    await fixture.whenStable();

    expect(reject).toHaveBeenCalledWith('a', 'This is not free');
    expect(titles(el)).toEqual(['Cinema tickets']);
  });

  it('moves to the admins section when opened from "Manage admins"', async () => {
    TestBed.configureTestingModule({
      imports: [AdminPage],
      providers: [
        provideRouter([]),
        provideFakes(createFakeAuth({ admin: true }), api),
        { provide: ActivatedRoute, useValue: { snapshot: { fragment: 'team-heading' } } },
      ],
    });
    const fixture = TestBed.createComponent(AdminPage);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();

    expect(document.activeElement?.id).toBe('team-heading');
    fixture.nativeElement.remove();
  });

  it('keeps the listing and shows an error if the review fails', async () => {
    vi.spyOn(api, 'approve').mockRejectedValue(new Error('network'));
    const { fixture, el } = await render();

    button(el, 'Approve').click();
    await fixture.whenStable();

    expect(titles(el)).toEqual(['Dance class', 'Cinema tickets']);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('did not work');
  });
});
