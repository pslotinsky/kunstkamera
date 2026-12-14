import { describe, expect, it } from 'vitest';

import { typesetCatalog } from '@/lib/string/typesetCatalog';
import { typesetRussian } from '@/lib/string/typesetRussian';

const NBSP = ' ';

describe('typesetRussian', () => {
  it('keeps one- and two-letter words on the line of the next word', () => {
    expect(typesetRussian('вырвала их из его рук, и против него')).toBe(
      `вырвала их${NBSP}из${NBSP}его рук, и${NBSP}против него`,
    );
  });

  it('keeps a short word with the number after it', () => {
    expect(typesetRussian('провизии на 8 дней')).toBe(
      `провизии на${NBSP}8 дней`,
    );
  });

  it('keeps a short word with the name filled in after it', () => {
    expect(typesetRussian('по Аурету, и {Malrec} цепляется')).toBe(
      `по${NBSP}Аурету, и${NBSP}{Malrec} цепляется`,
    );
  });

  it('keeps a dash on the line of the word before it', () => {
    expect(typesetRussian('Дайте лишь слово — и враги падут.')).toBe(
      `Дайте лишь слово${NBSP}— и${NBSP}враги падут.`,
    );
  });
});

describe('typesetCatalog', () => {
  it('typesets strings, lists and what messages return', () => {
    const catalog = typesetCatalog(
      {
        hint: 'готовится к завтрашнему дню',
        lines: ['и всё'],
        count: (count: number) => `${count} из ста`,
        size: 3,
      },
      typesetRussian,
    );

    expect(catalog.hint).toBe(`готовится к${NBSP}завтрашнему дню`);
    expect(catalog.lines).toEqual([`и${NBSP}всё`]);
    expect(catalog.count(5)).toBe(`5 из${NBSP}ста`);
    expect(catalog.size).toBe(3);
  });
});
