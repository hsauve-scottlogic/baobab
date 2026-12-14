import { Dictionary, en } from './en';

export interface Language {
  code: string;
  /** Name of the language written in that language, for the switcher. */
  nativeName: string;
  dir: 'ltr' | 'rtl';
  /**
   * Other languages may be partial: any missing key falls back to English.
   * Use `DeepPartial<Dictionary>` when typing a new dictionary.
   */
  dictionary: DeepPartial<Dictionary>;
}

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

export const DEFAULT_LANGUAGE = 'en';

/**
 * Register languages here. Example for Arabic (right-to-left):
 * `{ code: 'ar', nativeName: 'العربية', dir: 'rtl', dictionary: ar }`
 */
export const LANGUAGES: readonly Language[] = [
  { code: 'en', nativeName: 'English', dir: 'ltr', dictionary: en },
];
