import { describe, expect, it, vi } from 'vitest';

import { ru } from '@/ui/common/i18n/catalogs/ru';
import type { LanguageSetting } from '@/ui/common/i18n/LanguageSetting';
import {
  type CatalogLoaders,
  Localization,
} from '@/ui/common/i18n/Localization';
import type { Language } from '@/ui/common/i18n/types';

function createSetting(chosen: Language): LanguageSetting {
  return { chosen, store: vi.fn() } as unknown as LanguageSetting;
}

function createLoaders(): CatalogLoaders {
  return { ru: vi.fn(async () => ru) };
}

describe('Localization', () => {
  it('starts in English before anything is restored', () => {
    const localization = new Localization(createSetting('ru'), createLoaders());

    expect(localization.current).toBe('en');
    expect(localization.text.common.back).toBe('Back');
  });

  it('restores the chosen language, loading its catalog', async () => {
    const loaders = createLoaders();
    const localization = new Localization(createSetting('ru'), loaders);

    await localization.restore();

    expect(loaders.ru).toHaveBeenCalledOnce();
    expect(localization.current).toBe('ru');
    expect(localization.text.common.back).toBe(ru.common.back);
  });

  it('never loads a catalog for an English player', async () => {
    const loaders = createLoaders();
    const localization = new Localization(createSetting('en'), loaders);

    await localization.restore();

    expect(loaders.ru).not.toHaveBeenCalled();
  });

  it('shows English names as they are', () => {
    const localization = new Localization(createSetting('en'), createLoaders());

    expect(localization.name('Stormmere')).toBe('Stormmere');
  });

  it('translates names in Russian', async () => {
    const localization = new Localization(createSetting('ru'), createLoaders());

    await localization.restore();

    expect(localization.name('Stormmere')).toBe(ru.game.names.houses.Stormmere);
    expect(localization.name('Nowhere')).toBe('Nowhere');
  });

  it('stores a new language and tells listeners once its catalog is in', async () => {
    const setting = createSetting('en');
    const localization = new Localization(setting, createLoaders());
    const listener = vi.fn();

    localization.onChange(listener);
    await localization.setLanguage('ru');

    expect(setting.store).toHaveBeenCalledWith('ru');
    expect(listener).toHaveBeenCalledWith('ru');
    expect(localization.text.common.yea).toBe(ru.common.yea);
  });

  it('loads a catalog only once', async () => {
    const loaders = createLoaders();
    const localization = new Localization(createSetting('en'), loaders);

    await localization.setLanguage('ru');
    await localization.setLanguage('en');
    await localization.setLanguage('ru');

    expect(loaders.ru).toHaveBeenCalledOnce();
  });

  it('keeps the last choice when two requests overlap', async () => {
    const localization = new Localization(createSetting('en'), createLoaders());
    const listener = vi.fn();

    localization.onChange(listener);
    const toRussian = localization.setLanguage('ru');
    const backToEnglish = localization.setLanguage('en');
    await Promise.all([toRussian, backToEnglish]);

    expect(localization.current).toBe('en');
    expect(listener).not.toHaveBeenCalled();
  });

  it('does nothing when the language is unchanged', async () => {
    const setting = createSetting('en');
    const localization = new Localization(setting, createLoaders());
    const listener = vi.fn();

    localization.onChange(listener);
    await localization.setLanguage('en');

    expect(listener).not.toHaveBeenCalled();
    expect(setting.store).not.toHaveBeenCalled();
  });

  it('stops telling a listener once its signal aborts', async () => {
    const localization = new Localization(createSetting('en'), createLoaders());
    const listener = vi.fn();
    const lifetime = new AbortController();

    localization.onChange(listener, lifetime.signal);
    lifetime.abort();
    await localization.setLanguage('ru');

    expect(listener).not.toHaveBeenCalled();
  });

  it('fills names into story texts in their current form', async () => {
    const localization = new Localization(createSetting('ru'), createLoaders());

    await localization.restore();

    const avar = ru.game.names.people.Avar;
    const description = localization.scenario(4)?.description ?? '';

    expect(description).toContain(`предал ${avar}а`);
    expect(description).not.toMatch(/\{[A-Z]/);
  });

  it('keeps a house name on the line of the word before it', async () => {
    const localization = new Localization(createSetting('ru'), createLoaders());

    await localization.restore();

    const stormmere = ru.game.names.houses.Stormmere;
    const description = localization.scenario(1)?.description ?? '';

    expect(description).toContain(`из\u00A0дома\u00A0${stormmere}`);
  });
});
