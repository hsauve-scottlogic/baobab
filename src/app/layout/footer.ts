import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../core/site';
import { Logo } from '../shared/logo';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Logo, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .footer {
      background: var(--color-forest-deep);
      color: #fff;
      padding-block: 3rem 2rem;
      margin-block-start: 4rem;
    }
    .cols {
      display: grid;
      gap: 2rem;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 1.4rem;
      font-weight: 900;
      margin-block-end: 0.5rem;
    }
    h2 {
      font-size: 1.1rem;
      color: var(--color-apricot-tint);
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.4rem;
    }
    a {
      color: #fff;
    }
    .small {
      margin-block-start: 2.5rem;
      padding-block-start: 1.25rem;
      border-block-start: 1px solid rgb(255 255 255 / 20%);
      font-size: 0.9rem;
      color: var(--color-apricot-tint);
    }
    .small p {
      margin-block-end: 0.3rem;
    }
  `,
  template: `
    <footer class="footer">
      <div class="container">
        <div class="cols">
          <div>
            <p class="brand"><app-logo />{{ 'common.appName' | t }}</p>
            <p>{{ 'footer.about' | t }}</p>
          </div>
          <div>
            <h2>{{ 'footer.linksTitle' | t }}</h2>
            <ul>
              <li>
                <a routerLink="/about">{{ 'nav.about' | t }}</a>
              </li>
              <li>
                <a routerLink="/contact">{{ 'nav.contact' | t }}</a>
              </li>
              <li>
                <a routerLink="/submit">{{ 'nav.submit' | t }}</a>
              </li>
            </ul>
          </div>
          <div>
            <h2>{{ 'footer.helpTitle' | t }}</h2>
            <ul>
              <li>{{ 'footer.emergency' | t }}</li>
              <li>
                <a [href]="migrantHelpUrl" target="_blank" rel="noopener noreferrer">
                  {{ 'footer.migrantHelp' | t }}
                  <span class="visually-hidden">{{ 'common.opensInNewTab' | t }}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div class="small">
          <p>{{ 'footer.disclaimer' | t }}</p>
          <p>{{ 'footer.privacy' | t }}</p>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly migrantHelpUrl = SITE.migrantHelpUrl;
}
