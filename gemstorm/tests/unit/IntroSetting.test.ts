import { afterEach, describe, expect, it, vi } from 'vitest';

import { IntroSetting } from '@/ui/common/settings/IntroSetting';

function stubStorage(): Map<string, string> {
  const values = new Map<string, string>();

  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  });

  return values;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('IntroSetting', () => {
  it('plays the intro until it is switched off', () => {
    stubStorage();
    const intro = new IntroSetting();

    expect(intro.isEnabled).toBe(true);

    intro.setEnabled(false);

    expect(new IntroSetting().isEnabled).toBe(false);

    intro.setEnabled(true);

    expect(new IntroSetting().isEnabled).toBe(true);
  });

  it('plays the intro when the browser blocks storage', () => {
    const refuse = () => {
      throw new Error('Access denied');
    };
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse });
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    const intro = new IntroSetting();

    expect(() => intro.setEnabled(false)).not.toThrow();
    expect(intro.isEnabled).toBe(true);
  });
});
