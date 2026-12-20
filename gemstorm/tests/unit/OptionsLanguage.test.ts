// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { localization } from '@/ui/common/i18n/i18n';
import { OptionsControl } from '@/ui/common/Options/OptionsControl';
import { SoundBoard } from '@/ui/common/sound/SoundBoard';

let options: OptionsControl | undefined;

function mount(languageBlocked?: () => boolean): void {
  const container = document.createElement('div');

  document.body.append(container);
  options = new OptionsControl({ sounds: new SoundBoard(), languageBlocked });
  options.mount(container);
  options.show();
}

function languageButton(language: string): HTMLButtonElement {
  return document.querySelector<HTMLButtonElement>(
    `[data-language="${language}"]`,
  )!;
}

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
    },
  });
});

afterEach(() => {
  options?.unmount();
  options = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('Options language row', () => {
  it('switches the language when nothing blocks it', () => {
    const setLanguage = vi
      .spyOn(localization, 'setLanguage')
      .mockResolvedValue();

    mount();
    languageButton('ru').click();

    expect(setLanguage).toHaveBeenCalledWith('ru');
  });

  it('locks the row while the campaign cannot be rebuilt', () => {
    const setLanguage = vi
      .spyOn(localization, 'setLanguage')
      .mockResolvedValue();

    mount(() => true);
    languageButton('ru').click();

    expect(languageButton('ru').disabled).toBe(true);
    expect(setLanguage).not.toHaveBeenCalled();
  });
});
