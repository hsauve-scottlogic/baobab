import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiError } from '../../core/listings-api';
import { SubmitPage } from './submit-page';
import {
  createFakeAuth,
  createFakeListingsApi,
  FakeAuthOptions,
  FakeListingsApi,
  moderated,
  provideFakes,
} from '../../../testing/fakes';

describe('SubmitPage', () => {
  let api: FakeListingsApi;

  async function render(inputs: { type?: string; edit?: string } = {}, auth: FakeAuthOptions = {}) {
    TestBed.configureTestingModule({
      imports: [SubmitPage],
      providers: [provideRouter([]), provideFakes(createFakeAuth(auth), api)],
    });
    const fixture = TestBed.createComponent(SubmitPage);
    if (inputs.type) fixture.componentRef.setInput('type', inputs.type);
    if (inputs.edit) fixture.componentRef.setInput('edit', inputs.edit);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => {
    api = createFakeListingsApi();
  });

  function set(el: HTMLElement, id: string, value: string) {
    const field = el.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? 'change' : 'input'));
  }

  const button = (el: HTMLElement, text: string) =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes(text),
    )!;

  /** Fills in a valid activity and goes to the preview. */
  async function fillAndPreview(fixture: { whenStable(): Promise<unknown> }, el: HTMLElement) {
    set(el, 'f-title', 'Free family swim');
    set(el, 'f-description', 'Swimming for families.');
    await fixture.whenStable();
    set(el, 'f-category', 'sport');
    set(el, 'f-region', 'leeds');
    set(el, 'f-schedule', 'Sundays at 10am');
    el.querySelector<HTMLInputElement>('#f-cost')!.click();
    el.querySelector<HTMLInputElement>('#f-confirm')!.click();
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  }

  it('lists every problem in an error summary when submitted empty', async () => {
    const { fixture, el } = await render();
    set(el, 'f-organisation', '');
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    const summary = el.querySelector('.error-summary');
    expect(summary).not.toBeNull();
    expect(summary!.textContent).toContain('Enter your organisation name');
    expect(summary!.textContent).toContain('Choose an area');
    expect(el.querySelector('#f-title')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('pre-selects the listing type from the link the user followed', async () => {
    const { el } = await render({ type: 'volunteering' });
    expect(el.querySelector<HTMLSelectElement>('#f-type')!.value).toBe('volunteering');
  });

  it('fills in the organisation name and email from the account', async () => {
    const { el } = await render({}, { organisationName: 'Riverside', email: 'hi@riverside.org' });
    expect(el.querySelector<HTMLInputElement>('#f-organisation')!.value).toBe('Riverside');
    expect(el.querySelector<HTMLInputElement>('#f-contactEmail')!.value).toBe('hi@riverside.org');
  });

  it('previews, then sends the listing for review', async () => {
    const create = vi.spyOn(api, 'create');
    const { fixture, el } = await render({ type: 'activities' });
    await fillAndPreview(fixture, el);

    expect(el.querySelector('app-listing-card h3')?.textContent).toContain('Free family swim');
    expect(create).not.toHaveBeenCalled();

    button(el, 'Send for review').click();
    await fixture.whenStable();

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'activities',
        title: 'Free family swim',
        organisation: 'Sunny Days',
        contactEmail: 'org@example.org',
        category: 'sport',
        region: 'leeds',
        cost: 'free',
      }),
    );
    expect(create.mock.calls[0][0]).not.toHaveProperty('id');
    expect(el.textContent).toContain('your listing has been sent');
  });

  it('tells trusted organisations their listing is live', async () => {
    vi.spyOn(api, 'create').mockResolvedValue(moderated({ status: 'approved' }));
    const { fixture, el } = await render({ type: 'activities' }, { trusted: true });
    await fillAndPreview(fixture, el);

    button(el, 'Publish listing').click();
    await fixture.whenStable();
    expect(el.textContent).toContain('Your listing is live');
  });

  it('explains the limit when too many listings are waiting for review', async () => {
    vi.spyOn(api, 'create').mockRejectedValue(new ApiError('rate_limit', 'too many'));
    const { fixture, el } = await render({ type: 'activities' });
    await fillAndPreview(fixture, el);

    button(el, 'Send for review').click();
    await fixture.whenStable();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('too many listings waiting');
  });

  it('saves nothing when the hidden spam field is filled in', async () => {
    const create = vi.spyOn(api, 'create');
    const { fixture, el } = await render({ type: 'activities' });
    set(el, 'f-website', 'http://spam.example');
    await fillAndPreview(fixture, el);

    button(el, 'Send for review').click();
    await fixture.whenStable();
    expect(create).not.toHaveBeenCalled();
    expect(el.textContent).toContain('your listing has been sent');
  });

  it('loads an existing listing for editing and saves changes to it', async () => {
    vi.spyOn(api, 'get').mockResolvedValue(
      moderated({
        id: 'l-9',
        title: 'Old title',
        contactEmail: 'org@example.org',
        status: 'approved',
        endDate: '2027-01-31',
      }),
    );
    const update = vi.spyOn(api, 'update');
    const { fixture, el } = await render({ edit: 'l-9' });
    await fixture.whenStable();

    expect(el.querySelector('h1')?.textContent).toContain('Change your listing');
    expect(el.querySelector<HTMLInputElement>('#f-title')!.value).toBe('Old title');
    expect(el.querySelector<HTMLSelectElement>('#f-category')!.value).toBe('sport');

    set(el, 'f-title', 'New title');
    el.querySelector<HTMLInputElement>('#f-confirm')!.click();
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
    button(el, 'Send for review').click();
    await fixture.whenStable();

    expect(update).toHaveBeenCalledWith(
      'l-9',
      expect.objectContaining({ title: 'New title', endDate: '2027-01-31' }),
    );
  });
});
