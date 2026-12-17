import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/site';
import { Icon } from '../../shared/icon';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-contact-page',
  imports: [RouterLink, Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'theme-volunteering' },
  styles: `
    :host {
      display: block;
    }
    .cards {
      display: grid;
      gap: 1.25rem;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    }
    .card {
      padding: 1.5rem;
      background: var(--color-surface);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      border-block-start: 6px solid var(--theme);
    }
    .card h2 {
      font-size: 1.3rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--theme);
    }
    .urgent {
      border-block-start-color: var(--color-terracotta);
    }
    .urgent h2 {
      color: var(--color-terracotta);
    }
  `,
  template: `
    <header class="page-header">
      <div class="container">
        <h1>{{ 'contact.title' | t }}</h1>
        <p class="lead">{{ 'contact.lead' | t }}</p>
      </div>
    </header>
    <div class="container section cards">
      <section class="card">
        <h2><app-icon name="mail" />{{ 'contact.generalTitle' | t }}</h2>
        <p>
          {{ 'contact.general' | t }}
          <a [href]="'mailto:' + email">{{ email }}</a>
        </p>
      </section>
      <section class="card">
        <h2><app-icon name="heart" />{{ 'contact.orgTitle' | t }}</h2>
        <p>{{ 'contact.org' | t }}</p>
        <a class="btn btn-theme" routerLink="/submit">{{ 'nav.submit' | t }}</a>
      </section>
      <section class="card urgent">
        <h2><app-icon name="info" />{{ 'contact.urgentTitle' | t }}</h2>
        <p>
          <strong>{{ 'contact.urgentEmergency' | t }}</strong>
        </p>
        <p>
          {{ 'contact.urgentAsylum' | t }}
          <a [href]="migrantHelpUrl" target="_blank" rel="noopener noreferrer">
            migranthelpuk.org
            <span class="visually-hidden">{{ 'common.opensInNewTab' | t }}</span>
          </a>
        </p>
        <p>{{ 'contact.urgentNote' | t }}</p>
      </section>
    </div>
  `,
})
export class ContactPage {
  protected readonly email = SITE.contactEmail;
  protected readonly migrantHelpUrl = SITE.migrantHelpUrl;
}
