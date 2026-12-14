import { afterEach, describe, expect, it, vi } from 'vitest';

import { LanguageSetting } from '@/ui/common/i18n/LanguageSetting';

function stubStorage(
  initial: Record<string, string> = {},
): Map<string, string> {
  const values = new Map(Object.entries(initial));

  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  });

  return values;
}

function stubBrowser(languages: readonly string[]): void {
  vi.stubGlobal('navigator', { languages });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('LanguageSetting', () => {
  it('follows a Russian browser when nothing is stored', () => {
    stubStorage();
    stubBrowser(['ru-RU', 'en']);

    expect(new LanguageSetting().chosen).toBe('ru');
  });

  it('falls back to English for any other browser', () => {
    stubStorage();
    stubBrowser(['de-DE', 'fr']);

    expect(new LanguageSetting().chosen).toBe('en');
  });

  it('follows the first supported language in the browser order', () => {
    stubStorage();
    stubBrowser(['en-US', 'en', 'ru']);

    expect(new LanguageSetting().chosen).toBe('en');
  });

  it('prefers the stored choice over the browser', () => {
    stubStorage({ 'gemstorm.language': 'en' });
    stubBrowser(['ru-RU']);

    expect(new LanguageSetting().chosen).toBe('en');
  });

  it('ignores an unknown stored value', () => {
    stubStorage({ 'gemstorm.language': 'xx' });
    stubBrowser(['ru']);

    expect(new LanguageSetting().chosen).toBe('ru');
  });

  it('remembers a choice', () => {
    const values = stubStorage();
    stubBrowser(['en']);

    new LanguageSetting().store('ru');

    expect(values.get('gemstorm.language')).toBe('ru');
  });

  it('survives blocked storage', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    stubBrowser(['ru']);
    const setting = new LanguageSetting();

    expect(setting.chosen).toBe('ru');
    expect(() => setting.store('en')).not.toThrow();
  });
});
