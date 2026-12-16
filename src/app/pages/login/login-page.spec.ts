import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login-page';
import {
  createFakeAuth,
  createFakeListingsApi,
  FakeAuth,
  provideFakes,
} from '../../../testing/fakes';

describe('LoginPage', () => {
  let auth: FakeAuth;

  async function render(next?: string) {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), provideFakes(auth, createFakeListingsApi())],
    });
    const fixture = TestBed.createComponent(LoginPage);
    if (next) fixture.componentRef.setInput('next', next);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  function typeEmail(el: HTMLElement, value: string) {
    const input = el.querySelector<HTMLInputElement>('#f-email')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  beforeEach(() => {
    auth = createFakeAuth({ signedIn: false });
  });

  it('emails a sign-in link that returns to the page the user wanted', async () => {
    const send = vi.spyOn(auth, 'sendSignInLink');
    const { fixture, el } = await render('/submit?type=education');
    typeEmail(el, ' hi@example.org ');
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(send).toHaveBeenCalledWith('hi@example.org', '/submit?type=education');
    expect(el.querySelector('[role="status"] h2')?.textContent).toContain('Check your email');
  });

  it('asks for a valid email address before sending', async () => {
    const send = vi.spyOn(auth, 'sendSignInLink');
    const { fixture, el } = await render();
    typeEmail(el, 'not-an-email');
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(send).not.toHaveBeenCalled();
    expect(el.querySelector('#e-email')?.textContent).toContain('correct format');
    expect(el.querySelector('#f-email')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('shows an error if the email cannot be sent', async () => {
    vi.spyOn(auth, 'sendSignInLink').mockRejectedValue(new Error('rate limited'));
    const { fixture, el } = await render();
    typeEmail(el, 'hi@example.org');
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(el.querySelector('[role="alert"]')?.textContent).toContain('could not send the email');
  });
});
