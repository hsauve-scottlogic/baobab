import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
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
});
