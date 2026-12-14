import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslationParams, TranslationService } from './translation.service';

/**
 * `{{ 'nav.home' | t }}` or `{{ 'filters.resultsMany' | t: { count: 3 } }}`.
 * Impure so text updates when the language changes; the lookup is cheap.
 */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(TranslationService);

  transform(key: string, params?: TranslationParams): string {
    return this.i18n.t(key, params);
  }
}
