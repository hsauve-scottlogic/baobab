import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'star'
  | 'heart'
  | 'book'
  | 'info'
  | 'pin'
  | 'calendar'
  | 'tag'
  | 'external'
  | 'mail'
  | 'menu'
  | 'close'
  | 'search'
  | 'arrow';

/** Decorative line icons. Always pair with visible text; they are hidden from screen readers. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'icon', 'aria-hidden': 'true' },
  styles: `
    :host {
      display: inline-flex;
      inline-size: 1.25em;
      block-size: 1.25em;
      flex-shrink: 0;
    }
    svg {
      inline-size: 100%;
      block-size: 100%;
    }
    :host-context([dir='rtl']) .flip {
      transform: scaleX(-1);
    }
  `,
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
      [class.flip]="name() === 'arrow'"
    >
      @switch (name()) {
        @case ('star') {
          <svg:path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" />
        }
        @case ('heart') {
          <svg:path
            d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"
          />
        }
        @case ('book') {
          <svg:path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <svg:path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        }
        @case ('info') {
          <svg:circle cx="12" cy="12" r="10" />
          <svg:path d="M12 16v-4M12 8h.01" />
        }
        @case ('pin') {
          <svg:path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
          <svg:circle cx="12" cy="10" r="3" />
        }
        @case ('calendar') {
          <svg:rect x="3" y="4" width="18" height="18" rx="2" />
          <svg:path d="M16 2v4M8 2v4M3 10h18" />
        }
        @case ('tag') {
          <svg:path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z" />
          <svg:path d="M7 7h.01" />
        }
        @case ('external') {
          <svg:path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <svg:path d="M15 3h6v6M10 14L21 3" />
        }
        @case ('mail') {
          <svg:rect x="2" y="4" width="20" height="16" rx="2" />
          <svg:path d="M22 6l-10 7L2 6" />
        }
        @case ('menu') {
          <svg:path d="M3 6h18M3 12h18M3 18h18" />
        }
        @case ('close') {
          <svg:path d="M18 6L6 18M6 6l12 12" />
        }
        @case ('search') {
          <svg:circle cx="11" cy="11" r="7" />
          <svg:path d="M21 21l-4.3-4.3" />
        }
        @case ('arrow') {
          <svg:path d="M5 12h14M13 6l6 6-6 6" />
        }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
}
