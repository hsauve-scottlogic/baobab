import { TestBed } from '@angular/core/testing';
import { TranslationService } from './translation.service';

describe('TranslationService', () => {
  let i18n: TranslationService;

  beforeEach(() => {
    i18n = TestBed.inject(TranslationService);
  });

  it('looks up nested keys', () => {
    expect(i18n.t('nav.home')).toBe('Home');
  });

  it('fills in placeholders and leaves unknown ones alone', () => {
    expect(i18n.t('filters.resultsMany', { count: 4 })).toBe('4 listings');
    expect(i18n.t('filters.resultsMany')).toBe('{count} listings');
  });

  it('returns the key when it is missing, so gaps are easy to spot', () => {
    expect(i18n.t('nav.doesNotExist')).toBe('nav.doesNotExist');
  });

  it('sets the page language and direction', () => {
    TestBed.tick();
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });
});
