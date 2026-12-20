export type FractionKey = 'some' | 'half' | 'most' | 'all';

export interface Fraction {
  readonly key: FractionKey;
  readonly value: number;
}

export const FRACTIONS: readonly Fraction[] = [
  { key: 'some', value: 0.25 },
  { key: 'half', value: 0.5 },
  { key: 'most', value: 0.75 },
  { key: 'all', value: 1 },
];
