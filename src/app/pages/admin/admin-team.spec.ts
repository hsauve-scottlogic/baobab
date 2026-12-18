import { TestBed } from '@angular/core/testing';
import { AdminTeam } from './admin-team';
import { AdminError } from '../../core/auth.service';
import {
  createFakeAuth,
  createFakeListingsApi,
  FakeAuth,
  provideFakes,
} from '../../../testing/fakes';

describe('AdminTeam', () => {
  let auth: FakeAuth;

  async function render() {
    TestBed.configureTestingModule({
      imports: [AdminTeam],
      providers: [provideFakes(auth, createFakeListingsApi())],
    });
    const fixture = TestBed.createComponent(AdminTeam);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  const button = (el: HTMLElement, text: string) =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes(text),
    );
  const people = (el: HTMLElement) =>
    Array.from(el.querySelectorAll('.person .email')).map((e) =>
      e.textContent?.replace(/\s+/g, ' ').trim(),
    );
  async function type(fixture: { whenStable(): Promise<unknown> }, el: HTMLElement, value: string) {
    const input = el.querySelector<HTMLInputElement>('input[type="email"]')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  beforeEach(() => {
    auth = createFakeAuth({ admin: true, email: 'me@x.org' });
    vi.spyOn(auth, 'admins').mockResolvedValue([
      { id: 'user-1', email: 'me@x.org' },
      { id: 'user-2', email: 'sam@x.org' },
    ]);
  });

  it('lists the admins and only offers to remove others', async () => {
    const { el } = await render();
    expect(people(el)).toEqual(['me@x.org (you)', 'sam@x.org']);
    const removes = el.querySelectorAll('.person button');
    expect(removes.length).toBe(1);
    expect(removes[0].textContent).toContain('sam@x.org');
  });

  it('adds an admin by email', async () => {
    const setAdmin = vi.spyOn(auth, 'setAdmin');
    const { fixture, el } = await render();
    vi.spyOn(auth, 'admins').mockResolvedValue([
      { id: 'user-1', email: 'me@x.org' },
      { id: 'user-3', email: 'new@x.org' },
      { id: 'user-2', email: 'sam@x.org' },
    ]);

    await type(fixture, el, ' new@x.org ');

    expect(setAdmin).toHaveBeenCalledWith('new@x.org', true);
    expect(people(el)).toContain('new@x.org');
    expect(el.querySelector('[role="status"]')?.textContent).toContain('new@x.org is now an admin');
    expect(document.activeElement).toBe(el.querySelector('h2'));
  });

  it('checks the email before sending', async () => {
    const setAdmin = vi.spyOn(auth, 'setAdmin');
    const { fixture, el } = await render();

    await type(fixture, el, 'not-an-email');
    expect(el.querySelector('.error-message')?.textContent).toContain('correct format');

    await type(fixture, el, 'SAM@x.org');
    expect(el.querySelector('.error-message')?.textContent).toContain('already an admin');
    expect(setAdmin).not.toHaveBeenCalled();
  });

  it('explains when no one has signed in with that email', async () => {
    vi.spyOn(auth, 'setAdmin').mockRejectedValue(new AdminError('not_found', 'No account'));
    const { fixture, el } = await render();

    await type(fixture, el, 'stranger@x.org');

    const input = el.querySelector('input')!;
    expect(el.querySelector('.error-message')?.textContent).toContain('sign in once');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input);
  });

  it('removes an admin after confirmation', async () => {
    const setAdmin = vi.spyOn(auth, 'setAdmin');
    const { fixture, el } = await render();

    button(el, 'Remove')!.click();
    await fixture.whenStable();
    const confirm = button(el, 'Remove admin')!;
    expect(document.activeElement).toBe(confirm);
    vi.spyOn(auth, 'admins').mockResolvedValue([{ id: 'user-1', email: 'me@x.org' }]);
    confirm.click();
    await fixture.whenStable();

    expect(setAdmin).toHaveBeenCalledWith('sam@x.org', false);
    expect(people(el)).toEqual(['me@x.org (you)']);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('no longer an admin');
  });

  it('shows an error if the change fails', async () => {
    vi.spyOn(auth, 'setAdmin').mockRejectedValue(new Error('network'));
    const { fixture, el } = await render();

    button(el, 'Remove')!.click();
    await fixture.whenStable();
    button(el, 'Remove admin')!.click();
    await fixture.whenStable();

    expect(people(el)).toContain('sam@x.org');
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('did not work');
  });
});
