type LanguageCode = 'ru' | 'en' | 'uk' | 'pl';

interface Language {
  code: LanguageCode;
  /** Short label shown on the button. */
  label: string;
  /** Full native name, used for the tooltip and the accessible name. */
  name: string;
}

const LANGUAGES: Language[] = [
  { code: 'ru', label: 'RU', name: 'Русский' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'uk', label: 'UK', name: 'Українська' },
  { code: 'pl', label: 'PL', name: 'Polski' },
];

const DEFAULT_LANGUAGE: LanguageCode = 'en';

export { LANGUAGES, DEFAULT_LANGUAGE, type Language, type LanguageCode };
