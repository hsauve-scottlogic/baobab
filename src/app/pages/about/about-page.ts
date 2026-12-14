import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Logo } from '../../shared/logo';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-about-page',
  imports: [Logo, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'theme-education' },
  styles: `
    :host {
      display: block;
    }
    .prose {
      max-inline-size: 44rem;
    }
    .prose h2 {
      color: var(--theme);
      margin-block-start: 2rem;
    }
    .big-logo ::ng-deep svg {
      inline-size: 5rem;
      block-size: 5rem;
    }
  `,
  template: `
    <header class="page-header">
      <div class="container">
        <span class="big-logo"><app-logo /></span>
        <h1>{{ 'about.title' | t }}</h1>
        <p class="lead">{{ 'about.lead' | t }}</p>
      </div>
    </header>
    <div class="container section prose">
      <p class="notice">{{ 'about.placeholder' | t }}</p>
      <h2>{{ 'about.whyTitle' | t }}</h2>
      <p>{{ 'about.why' | t }}</p>
      <h2>{{ 'about.whatTitle' | t }}</h2>
      <p>{{ 'about.what' | t }}</p>
    </div>
  `,
})
export class AboutPage {}
