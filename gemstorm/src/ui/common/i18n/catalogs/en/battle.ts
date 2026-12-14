import { pluralEn } from '@/lib/string/pluralEn';

export const battle = {
  retreat: 'Retreat',
  auto: 'Auto',
  fence: 'Fence',
  wait: 'Wait',
  skip: 'Skip',
  food: 'Food',
  versus: 'vs',
  day: (day: number): string => `Day ${day}`,
  supplyDays: (days: number): string =>
    `${days} ${pluralEn(days, 'day', 'days')}`,
  chooseUnit: 'Choose a unit to order.',
  moveWhere: (unit: string, cell: string): string =>
    `${unit} at ${cell} — move where?`,
  moveOrStrike: (unit: string, cell: string): string =>
    `${unit} at ${cell} — move, or strike whom?`,
  strikeWhom: (unit: string, cell: string): string =>
    `${unit} at ${cell} — strike whom?`,
  fenceWhere: (unit: string, cell: string): string =>
    `${unit} at ${cell} — fence where?`,
  fenceUp: 'The fence is up.',
  fenceDown: 'The fence comes down.',
  couldNotManage: (unit: string): string => `${unit} could not manage it.`,
  goHome: 'Abandon the field and go home?',
  fleeTo: 'Abandon the field and flee to',
  handOver: 'Let the computer fight the rest of this battle?',
  fightsAlone: (commander: string): string => `${commander} fights on alone…`,
  moving: 'Moving…',
  blowsFall: 'Blows fall…',
  enemyMoving: 'The enemy is moving…',
};
