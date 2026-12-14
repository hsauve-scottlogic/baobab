import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SubmitPage } from './submit-page';

describe('SubmitPage', () => {
  async function render(type?: string) {
    TestBed.configureTestingModule({ imports: [SubmitPage], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SubmitPage);
    if (type) fixture.componentRef.setInput('type', type);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  function set(el: HTMLElement, id: string, value: string) {
    const field = el.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? 'change' : 'input'));
  }

  it('lists every problem in an error summary when submitted empty', async () => {
    const { fixture, el } = await render();
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    const summary = el.querySelector('.error-summary');
    expect(summary).not.toBeNull();
    expect(summary!.textContent).toContain('Enter your organisation name');
    expect(summary!.textContent).toContain('Choose an area');
    expect(el.querySelector('#f-title')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('pre-selects the listing type from the link the user followed', async () => {
    const { el } = await render('volunteering');
    expect(el.querySelector<HTMLSelectElement>('#f-type')!.value).toBe('volunteering');
  });

  it('shows a preview of the listing when the form is valid', async () => {
    const { fixture, el } = await render('activities');
    set(el, 'f-organisation', 'Sunny Days');
    set(el, 'f-contactEmail', 'hi@example.org');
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

    expect(el.querySelector('.error-summary')).toBeNull();
    expect(el.querySelector('app-listing-card h3')?.textContent).toContain('Free family swim');
  });
});
