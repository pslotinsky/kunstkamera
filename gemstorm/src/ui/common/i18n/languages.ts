import type { Language } from './types';

export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  en: 'English',
  ru: 'Русский',
};

export const LANGUAGES = Object.keys(LANGUAGE_NAMES) as readonly Language[];
