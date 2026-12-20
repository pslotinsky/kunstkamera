export type RussianCase = 'gen' | 'dat' | 'acc' | 'ins' | 'pre';

interface Pattern {
  readonly ending: string;
  readonly matches: (word: string) => boolean;
  readonly endings: (stem: string) => Readonly<Record<RussianCase, string>>;
}

const HUSHING = /[жшчщц]$/;
const VELAR_OR_HUSHING = /[гкхжшчщ]$/;

const PATTERNS: readonly Pattern[] = [
  {
    ending: 'а',
    matches: (word) => word.endsWith('а'),
    endings: (stem) => ({
      gen: VELAR_OR_HUSHING.test(stem) ? 'и' : 'ы',
      dat: 'е',
      acc: 'у',
      ins: HUSHING.test(stem) ? 'ей' : 'ой',
      pre: 'е',
    }),
  },
  {
    ending: 'я',
    matches: (word) => word.endsWith('я'),
    endings: () => ({ gen: 'и', dat: 'е', acc: 'ю', ins: 'ей', pre: 'е' }),
  },
  {
    ending: 'ь',
    matches: (word) => word.endsWith('ь'),
    endings: () => ({ gen: 'я', dat: 'ю', acc: 'я', ins: 'ем', pre: 'е' }),
  },
  {
    ending: 'й',
    matches: (word) => word.endsWith('й'),
    endings: () => ({ gen: 'я', dat: 'ю', acc: 'я', ins: 'ем', pre: 'е' }),
  },
  {
    ending: '',
    matches: (word) => /[бвгджзклмнпрстфхцчшщ]$/.test(word),
    endings: (stem) => ({
      gen: 'а',
      dat: 'у',
      acc: 'а',
      ins: HUSHING.test(stem) ? 'ем' : 'ом',
      pre: 'е',
    }),
  },
];

export function declineRu(name: string, form: RussianCase): string {
  const pattern = /\s/.test(name)
    ? undefined
    : PATTERNS.find((candidate) => candidate.matches(name));

  if (!pattern) {
    return name;
  }

  const stem = name.slice(0, name.length - pattern.ending.length);

  return stem + pattern.endings(stem)[form];
}
