// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { typesetRussian } from '@/lib/string/typesetRussian';
import {
  markName,
  markNames,
  type ProseName,
  readMarks,
} from '@/ui/common/i18n/prose';
import { proseNodes } from '@/ui/common/i18n/proseNodes';

const NBSP = ' ';

const names = new Map<string, ProseName>([
  ['Avar', { text: 'Авар', kind: 'person' }],
  ['Stormmere', { text: 'Стормир', kind: 'house' }],
  ['Rookhaven', { text: 'Грачиное Гнездо', kind: 'province' }],
  ['Ashwing', { text: 'Пеплокрыл', kind: 'other' }],
]);

function html(nodes: Node[]): string {
  const holder = document.createElement('p');

  holder.append(...nodes);

  return holder.innerHTML;
}

describe('markNames', () => {
  it('records where each filled-in name sits, in its declined form', () => {
    const prose = markNames(
      'Он предал {Avar:acc} ради дома {Stormmere}.',
      names,
      'ru',
    );

    expect(prose.text).toBe(`Он предал Авара ради дома${NBSP}Стормир.`);
    expect(
      prose.marks.map(({ start, end, kind }) => [
        prose.text.slice(start, end),
        kind,
      ]),
    ).toEqual([
      ['Авара', 'person'],
      ['Стормир', 'house'],
    ]);
  });
});

describe('proseNodes', () => {
  it('wraps houses, people and provinces, leaving other names plain', () => {
    const prose = markNames(
      '{Avar} из дома {Stormmere} у {Rookhaven}, где {Ashwing}',
      names,
      'ru',
    );
    const shown = html(proseNodes(prose));

    expect(shown).toMatch(/<span class="[^"]*name[^"]*">Авар<\/span>/);
    expect(shown).toMatch(/<span class="[^"]*name[^"]*">Стормир<\/span>/);
    expect(shown).toMatch(
      /<span class="[^"]*name[^"]*">Грачиное Гнездо<\/span>/,
    );
    expect(shown).toContain('где Пеплокрыл');
  });

  it('cuts a name in two when the slice ends inside it', () => {
    const prose = markNames('Дом {Stormmere}', names, 'ru');
    const written = html(proseNodes(prose, 0, 6));
    const unwritten = html(proseNodes(prose, 6));

    expect(written).toMatch(
      /Дом&nbsp;<span class="[^"]*name[^"]*">Ст<\/span>$/,
    );
    expect(unwritten).toMatch(/^<span class="[^"]*name[^"]*">ормир<\/span>$/);
  });
});

describe('readMarks', () => {
  it('finds the names a message was given, and drops the marks', () => {
    const message = (house: string, province: string): string =>
      `Дом ${house} нападает на провинцию ${province}.`;
    const prose = readMarks(
      message(
        markName('Варренгард', 'house'),
        markName('Терновый Обрыв', 'province'),
      ),
    );

    expect(prose.text).toBe(
      'Дом Варренгард нападает на провинцию Терновый Обрыв.',
    );
    expect(
      prose.marks.map(({ start, end, kind }) => [
        prose.text.slice(start, end),
        kind,
      ]),
    ).toEqual([
      ['Варренгард', 'house'],
      ['Терновый Обрыв', 'province'],
    ]);
  });

  it('keeps a short Russian word on the line of a marked name', () => {
    const prose = readMarks(
      typesetRussian(`отходит к ${markName('Варренгард', 'house')}`),
    );

    expect(prose.text).toBe(`отходит к${NBSP}Варренгард`);
  });
});
