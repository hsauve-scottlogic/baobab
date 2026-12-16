import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { createFakeAuth, createFakeListingsApi, provideFakes } from '../testing/fakes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideFakes(createFakeAuth({ signedIn: false }), createFakeListingsApi()),
      ],
    }).compileComponents();
  });

  it('renders the skip link, header navigation and footer', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.skip-link')?.textContent).toContain('Skip to main content');
    const navLinks = Array.from(el.querySelectorAll('nav a')).map((a) => a.textContent?.trim());
    expect(navLinks).toEqual(
      expect.arrayContaining(['Activities', 'Volunteer', 'Education', 'Information', 'About']),
    );
    expect(el.querySelector('footer')?.textContent).toContain('not legal advice');
  });

  it('offers organisation sign-in to signed-out visitors', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('nav a'));
    const texts = links.map((a) => a.textContent?.trim());
    expect(texts).toContain('Organisation sign in');
    expect(texts).not.toContain('Review queue');
  });
});
