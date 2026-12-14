import { describe, expect, it } from 'vitest';

import { declineRu } from '@/lib/string/declineRu';

describe('declineRu', () => {
  it.each([
    ['Авар', 'gen', 'Авара'],
    ['Авар', 'dat', 'Авару'],
    ['Авар', 'acc', 'Авара'],
    ['Авар', 'ins', 'Аваром'],
    ['Авар', 'pre', 'Аваре'],
    ['Олисс', 'ins', 'Олиссом'],
  ] as const)(
    'declines a name ending in a consonant: %s → %s',
    (name, form, expected) => {
      expect(declineRu(name, form)).toBe(expected);
    },
  );

  it.each([
    ['Изена', 'gen', 'Изены'],
    ['Изена', 'dat', 'Изене'],
    ['Изена', 'acc', 'Изену'],
    ['Изена', 'ins', 'Изеной'],
    ['Веша', 'gen', 'Веши'],
    ['Веша', 'ins', 'Вешей'],
  ] as const)(
    'declines a name ending in -а: %s → %s',
    (name, form, expected) => {
      expect(declineRu(name, form)).toBe(expected);
    },
  );

  it.each([
    ['Кестрель', 'gen', 'Кестреля'],
    ['Кестрель', 'ins', 'Кестрелем'],
    ['Андрей', 'acc', 'Андрея'],
    ['Андрей', 'ins', 'Андреем'],
  ] as const)(
    'declines a name ending in -ь or -й: %s → %s',
    (name, form, expected) => {
      expect(declineRu(name, form)).toBe(expected);
    },
  );

  it('leaves names of more than one word as they are', () => {
    expect(declineRu('Серая Топь', 'gen')).toBe('Серая Топь');
  });
});
