import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container section">
      <h1>{{ 'notFound.title' | t }}</h1>
      <p class="lead">{{ 'notFound.text' | t }}</p>
      <a class="btn btn-primary" routerLink="/">{{ 'notFound.home' | t }}</a>
    </div>
  `,
})
export class NotFoundPage {}
