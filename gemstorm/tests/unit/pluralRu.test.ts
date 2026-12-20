import { describe, expect, it } from 'vitest';

import { pluralRu } from '@/lib/string/pluralRu';

const pick = (count: number) => pluralRu(count, 'день', 'дня', 'дней');

describe('pluralRu', () => {
  it.each([
    [1, 'день'],
    [21, 'день'],
    [101, 'день'],
    [2, 'дня'],
    [4, 'дня'],
    [22, 'дня'],
    [5, 'дней'],
    [11, 'дней'],
    [12, 'дней'],
    [14, 'дней'],
    [25, 'дней'],
    [0, 'дней'],
  ])('uses the right form for %i', (count, form) => {
    expect(pick(count)).toBe(form);
  });
});
