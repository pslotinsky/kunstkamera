import { LANGUAGES } from './languages';
import type { Language } from './types';

const LANGUAGE_KEY = 'gemstorm.language';

export class LanguageSetting {
  public get chosen(): Language {
    return this.stored ?? this.preferred;
  }

  public store(language: Language): void {
    try {
      this.storage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      console.debug('[settings] could not store the language', error);
    }
  }

  private get stored(): Language | undefined {
    try {
      const value = this.storage.getItem(LANGUAGE_KEY);

      return LANGUAGES.find((language) => language === value);
    } catch (error) {
      console.debug('[settings] could not read the language', error);

      return undefined;
    }
  }

  private get preferred(): Language {
    const browser = globalThis.navigator?.languages ?? [];
    const first = browser
      .map((tag) => tag.toLowerCase().slice(0, 2))
      .find((code) => LANGUAGES.some((language) => language === code));

    return first === 'ru' ? 'ru' : 'en';
  }

  private get storage(): Storage {
    return globalThis.localStorage;
  }
}
