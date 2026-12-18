import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The Baobab mark: a baobab tree under a rising sun. Decorative; the name is given as text beside it.
 * Size it with the `--logo-size` custom property (default 2.5rem). */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  styles: `
    :host {
      display: inline-flex;
    }
    svg {
      inline-size: var(--logo-size, 2.5rem);
      block-size: var(--logo-size, 2.5rem);
    }
  `,
  template: `
    <svg viewBox="0 0 48 48" focusable="false">
      <circle cx="24" cy="22" r="20" fill="#FDEADB" />
      <circle cx="33" cy="13" r="6" fill="#F4A261" />
      <path
        fill="#2C5E47"
        d="M5 19.5c0-3.6 3.4-5.7 6.6-4.9 1.4-3.6 6.2-4.9 9.3-2.4 2.6-2.6 7.8-2.1 9.6 1.2 3.6-.8 7.7 1 8.2 4.3 3.3.1 5.3 2.3 4.3 4.6-.8 1.9-3 2.6-5.3 2.1H9.6C6.8 24.4 5 22.4 5 19.5z"
      />
      <path
        fill="#7A4A2C"
        d="M20 22.5h8.4c-.9 4-.9 8.4.3 12.6l1.9 6.4H17.4l1.9-6.4c1.2-4.2 1.4-8.6.7-12.6z"
      />
      <path
        fill="none"
        stroke="#7A4A2C"
        stroke-width="1.6"
        stroke-linecap="round"
        d="M21.5 23.5l-4-3.5M27 23.5l4.5-3.8M24.2 23v-4.5"
      />
      <path fill="#D9692F" d="M6 41.5h36a2 2 0 0 1 0 4H6a2 2 0 0 1 0-4z" />
    </svg>
  `,
})
export class Logo {}
