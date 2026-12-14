import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { en } from './en';
import { DEFAULT_LANGUAGE, Language, LANGUAGES } from './languages';

export type TranslationParams = Record<string, string | number>;

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly document = inject(DOCUMENT);
  private readonly _lang = signal(DEFAULT_LANGUAGE);

  readonly languages = LANGUAGES;
  readonly language = computed<Language>(
    () => LANGUAGES.find((l) => l.code === this._lang()) ?? LANGUAGES[0],
  );

  constructor() {
    // Keep <html lang dir> in step so screen readers and right-to-left layouts work.
    effect(() => {
      const { code, dir } = this.language();
      this.document.documentElement.lang = code;
      this.document.documentElement.dir = dir;
    });
  }

  setLanguage(code: string): void {
    if (LANGUAGES.some((l) => l.code === code)) this._lang.set(code);
  }

  /** Looks up a dot-separated key, e.g. `nav.home`, falling back to English, then to the key itself. */
  t(key: string, params?: TranslationParams): string {
    const text = lookup(this.language().dictionary, key) ?? lookup(en, key) ?? key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match,
    );
  }
}

function lookup(dictionary: unknown, key: string): string | undefined {
  let node: unknown = dictionary;
  for (const part of key.split('.')) {
    if (node === null || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}
