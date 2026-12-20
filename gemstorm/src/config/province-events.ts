import type { CharacteristicsKey } from '@/core/domain/Characteristics';
import type { DevelopmentKey } from '@/core/domain/Development';
import type { ResourceKey } from '@/core/domain/Resources';

interface EventDescription {
  readonly id: string;
  readonly image: string;
}

type GoodwillEffect =
  | { readonly kind: 'resources'; readonly stat: ResourceKey }
  | { readonly kind: 'development'; readonly stat: DevelopmentKey }
  | {
      readonly kind: 'character';
      readonly stats: readonly CharacteristicsKey[];
      readonly raisesFame?: boolean;
    }
  | { readonly kind: 'banshee' }
  | { readonly kind: 'nerith' };

export interface GoodwillEventDefinition extends EventDescription {
  readonly kind: 'good' | 'bad';
  readonly goodwill: number;
  readonly effect: GoodwillEffect;
}

export type ProvinceEventDefinition =
  | GoodwillEventDefinition
  | DisasterDefinition
  | RampageDefinition;

export const EVENT_BALANCE = {
  goodwillEventChance: 0.4,
} as const;

export const GOOD_EVENTS: readonly GoodwillEventDefinition[] = [
  {
    id: 'redcaps',
    image: 'redcaps',
    goodwill: 1,
    kind: 'good',
    effect: { kind: 'development', stat: 'cultivation' },
  },
  {
    id: 'elvish-troubadour',
    image: 'elvish-troubadour',
    goodwill: 1,
    kind: 'good',
    effect: { kind: 'development', stat: 'loyalty' },
  },
  {
    id: 'leprechaun',
    image: 'leprechaun',
    goodwill: 2,
    kind: 'good',
    effect: { kind: 'resources', stat: 'gold' },
  },
  {
    id: 'far-gorta',
    image: 'far-gorta',
    goodwill: 2,
    kind: 'good',
    effect: { kind: 'resources', stat: 'food' },
  },
  {
    id: 'fairy',
    image: 'fairy',
    goodwill: 2,
    kind: 'good',
    effect: { kind: 'resources', stat: 'troops' },
  },
  {
    id: 'stormherald',
    image: 'stormherald',
    goodwill: 1,
    kind: 'good',
    effect: { kind: 'development', stat: 'protection' },
  },
  {
    id: 'unicorn',
    image: 'unicorn',
    goodwill: 3,
    kind: 'good',
    effect: { kind: 'character', stats: ['intelligence', 'war'] },
  },
  {
    id: 'gwraig',
    image: 'gwraig',
    goodwill: 3,
    kind: 'good',
    effect: { kind: 'character', stats: ['charisma'], raisesFame: true },
  },
  {
    id: 'nerith',
    image: 'nerith',
    effect: { kind: 'nerith' },
    goodwill: 3,
    kind: 'good',
  },
];

export const BAD_EVENTS: readonly GoodwillEventDefinition[] = [
  {
    id: 'durahan',
    image: 'durahan',
    goodwill: -1,
    kind: 'bad',
    effect: { kind: 'development', stat: 'protection' },
  },
  {
    id: 'black-annis',
    image: 'black-annis',
    goodwill: -1,
    kind: 'bad',
    effect: { kind: 'development', stat: 'loyalty' },
  },
  {
    id: 'banshee',
    image: 'banshee',
    goodwill: -3,
    kind: 'bad',
    effect: { kind: 'banshee' },
  },
  {
    id: 'pixies',
    image: 'pixies',
    goodwill: -1,
    kind: 'bad',
    effect: { kind: 'development', stat: 'cultivation' },
  },
  {
    id: 'hobgoblins',
    image: 'hobgoblins',
    goodwill: -2,
    kind: 'bad',
    effect: { kind: 'resources', stat: 'gold' },
  },
  {
    id: 'granaryfiends',
    image: 'granaryfiends',
    goodwill: -2,
    kind: 'bad',
    effect: { kind: 'resources', stat: 'food' },
  },
  {
    id: 'shrieker',
    image: 'shrieker',
    goodwill: -3,
    kind: 'bad',
    effect: { kind: 'resources', stat: 'troops' },
  },
];

export interface DisasterDefinition extends EventDescription {
  readonly kind: 'disaster';
  readonly months: readonly number[];
  readonly chance: number | ((loyalty: number) => number);
  readonly lossDivisor: number;
  readonly mitigated?: boolean;
  readonly resourceLosses: readonly ResourceKey[];
  readonly developmentLosses: readonly DevelopmentKey[];
  readonly provinces?: readonly number[];
}

const MAX_LOYALTY = 100;
const FIRE_LOYALTY_DIVISOR = 4;

export const DISASTERS: readonly DisasterDefinition[] = [
  {
    id: 'plague',
    image: 'plague',
    chance: 0.05,
    lossDivisor: 5,
    resourceLosses: ['troops'],
    developmentLosses: ['loyalty', 'cultivation', 'protection'],
    kind: 'disaster',
    months: [3, 6, 9, 12],
  },
  {
    id: 'heavy-snow',
    image: 'heavy-snow',
    chance: 0.3,
    lossDivisor: 10,
    resourceLosses: [],
    developmentLosses: ['loyalty', 'cultivation'],
    kind: 'disaster',
    months: [12],
    provinces: [1, 2, 3, 4, 5],
  },
  {
    id: 'fire',
    image: 'fire',
    chance: (loyalty) =>
      Math.floor((MAX_LOYALTY - loyalty) / FIRE_LOYALTY_DIVISOR) / MAX_LOYALTY,
    lossDivisor: 5,
    mitigated: true,
    resourceLosses: ['gold', 'food', 'troops'],
    developmentLosses: ['loyalty', 'cultivation', 'protection'],
    kind: 'disaster',
    months: [9],
    provinces: [7, 9, 10, 13, 14, 15],
  },
  {
    id: 'flood',
    image: 'flood',
    chance: 0.15,
    lossDivisor: 5,
    mitigated: true,
    resourceLosses: ['gold', 'food', 'troops'],
    developmentLosses: ['loyalty', 'cultivation', 'protection'],
    kind: 'disaster',
    months: [6],
    provinces: [17, 18, 19, 20, 21, 22, 28, 29],
  },
  {
    id: 'earthquake',
    image: 'earthquake',
    chance: 0.1,
    lossDivisor: 4,
    mitigated: true,
    resourceLosses: ['troops'],
    developmentLosses: ['loyalty', 'cultivation', 'protection'],
    kind: 'disaster',
    months: [3],
    provinces: [24, 25, 26, 27],
  },
];

interface RampageDefinition extends EventDescription {
  readonly kind: 'rampage';
}

export const RAMPAGE: RampageDefinition = {
  id: 'rampage',
  image: 'rampage',
  kind: 'rampage',
};
