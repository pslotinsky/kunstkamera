import { declineRu, type RussianCase } from '@/lib/string/declineRu';

import type { Catalog } from './catalogs/en';
import type { Language } from './types';

const NAME_TOKEN = /\{([A-Z][^{}:]*)(?::(gen|dat|acc|ins|pre))?\}/g;

const SPACED_NAME_TOKEN = new RegExp(`( ?)${NAME_TOKEN.source}`, 'g');

const NO_BREAK_SPACE = '\u00A0';

const DECLINE: Readonly<
  Record<Language, (name: string, form: RussianCase) => string>
> = {
  en: (name) => name,
  ru: declineRu,
};

export type NameKind = 'house' | 'person' | 'province' | 'other';

const NAME_KINDS: Readonly<Record<string, NameKind>> = {
  houses: 'house',
  people: 'person',
  provinces: 'province',
};

export interface ProseName {
  readonly text: string;
  readonly kind: NameKind;
}

export interface NameMark {
  readonly start: number;
  readonly end: number;
  readonly kind: NameKind;
}

export interface Prose {
  readonly text: string;
  readonly marks: readonly NameMark[];
}

const NAME_OPENINGS: Readonly<Record<NameKind, string>> = {
  house: '\uE000',
  person: '\uE001',
  province: '\uE002',
  other: '\uE003',
};
const NAME_CLOSING = '\uE004';
const MARKED_NAME = /([\uE000-\uE003])([^\uE004]*)\uE004/g;
const KIND_OF_OPENING = new Map(
  Object.entries(NAME_OPENINGS).map(([kind, opening]) => [
    opening,
    kind as NameKind,
  ]),
);

export function markName(text: string, kind: NameKind): string {
  return NAME_OPENINGS[kind] + text + NAME_CLOSING;
}

export function readMarks(text: string): Prose {
  const marks: NameMark[] = [];
  let plain = '';
  let read = 0;

  for (const match of text.matchAll(MARKED_NAME)) {
    const [whole, opening = '', name = ''] = match;

    plain += text.slice(read, match.index);
    read = match.index + whole.length;
    marks.push({
      start: plain.length,
      end: plain.length + name.length,
      kind: KIND_OF_OPENING.get(opening) ?? 'other',
    });
    plain += name;
  }

  return { text: plain + text.slice(read), marks };
}

export function nameTable(catalog: Catalog): Map<string, ProseName> {
  return new Map(
    Object.entries(catalog.game.names).flatMap(([kind, names]) =>
      Object.entries(names).map(([id, text]) => [
        id,
        { text, kind: NAME_KINDS[kind] ?? 'other' },
      ]),
    ),
  );
}

export function markNames(
  text: string,
  names: ReadonlyMap<string, ProseName>,
  language: Language,
): Prose {
  const marks: NameMark[] = [];
  let filled = '';
  let read = 0;

  for (const match of text.matchAll(SPACED_NAME_TOKEN)) {
    const [token, space = '', id = '', form] = match;
    const name = names.get(id);

    filled += text.slice(read, match.index);
    read = match.index + token.length;

    if (name === undefined) {
      filled += token;
    } else {
      const shown = form
        ? DECLINE[language](name.text, form as RussianCase)
        : name.text;

      filled += space && name.kind === 'house' ? NO_BREAK_SPACE : space;
      marks.push({
        start: filled.length,
        end: filled.length + shown.length,
        kind: name.kind,
      });
      filled += shown;
    }
  }

  return { text: filled + text.slice(read), marks };
}

export function fillNames(
  text: string,
  names: ReadonlyMap<string, ProseName>,
  language: Language,
): string {
  return markNames(text, names, language).text;
}

export function namesIn(text: string): string[] {
  return [...text.matchAll(NAME_TOKEN)].map((match) => match[1] ?? '');
}
