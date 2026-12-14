import { pluralEn } from '@/lib/string/pluralEn';

export const commands = {
  panel: {
    menu: 'Menu',
    advisor: 'Advisor',
    askAdvisor: (advisor: string): string => `Ask ${advisor} for advice`,
  },
  info: {
    selectProvince: 'Select a province.',
    crest: (house: string): string => `${house} crest`,
    resources: 'Resources',
    development: 'Development',
  },
  stats: {
    gold: 'Gold',
    food: 'Food',
    troops: 'Troops',
    loyalty: 'Loyalty',
    cultivation: 'Cultivation',
    protection: 'Protection',
  },
  turn: {
    skipTurn: 'Skip Turn',
    caption: (turn: number, province: string): string =>
      `Turn ${turn}: ${province}`,
    victory: (house: string): string => `Victory — ${house}`,
    defeat: (house: string): string => `Defeat — ${house}`,
  },
  fractions: {
    some: 'Some',
    half: 'Half',
    most: 'Most',
    all: 'All',
  },
  amounts: {
    troops: (min: number, max: number): string =>
      `How many troops (${min}–${max})?`,
    food: (min: number, max: number): string =>
      `How much food (${min}–${max})?`,
    gold: (min: number, max: number): string =>
      `How much gold (${min}–${max})?`,
  },
  whichProvince: 'Which province?',
  bringFifthUnit: 'Bring a 5th unit?',
  attack: {
    where: 'Attack where?',
    title: (province: string): string => `Attack ${province}`,
    ordersFrom: (general: string): string => `Orders from ${general}`,
    ledBy: (general: string): string => `Led by ${general}`,
    figures: (gold: number, days: number): string =>
      `Deployment ${gold} gold · supply ${days} ${pluralEn(days, 'day', 'days')}`,
  },
  recruit: {
    title: 'Recruit',
    notEnoughGold: 'Not enough gold to recruit',
  },
  moveTroops: {
    where: 'Move troops where?',
    title: (province: string): string => `Move to ${province}`,
    claimTitle: (province: string): string => `Move to ${province} (claim)`,
  },
  hireMonster: {
    title: 'Hire Monster',
    modes: { hire: 'Hire', dismiss: 'Dismiss' },
    empty: {
      hire: 'Nothing to hire here.',
      dismiss: 'No units to dismiss.',
    },
    categories: { monster: 'Monster', mercenary: 'Mercenary' },
    gold: 'gold',
    strength: 'Strength',
    cost: 'Cost',
    attackRange: 'Attack range',
    preview: 'Preview',
  },
  develop: {
    prompt: (cost: number): string => `Invest ${cost} gold in what?`,
  },
  trade: {
    prices: {
      low: 'The prices are low.',
      average: 'The prices are average.',
      high: 'The prices are high.',
    },
    directions: { buy: 'Buy', sell: 'Sell' },
    titles: { buy: 'Buy food', sell: 'Sell food' },
    sellRange: (min: number, max: number): string =>
      `Sell how much Food (${min}–${max})?`,
    buyRange: (min: number, max: number): string =>
      `Spend how much Gold (${min}–${max})?`,
    unavailable: 'No trade available',
  },
  giveFood: {
    title: 'Give Food',
    prompt: 'Give how much food?',
    notEnough: "You don't have enough food",
    training: (amount: number): string =>
      `Give ${amount} Food to train the governor's Charisma?`,
  },
  transport: {
    directions: { send: 'Send', receive: 'Receive' },
    sendOrReceive: 'Send or receive?',
    questions: {
      send: 'Transport to where?',
      receive: 'Transport from where?',
    },
    to: (province: string): string => `Transport to ${province}`,
    from: (province: string): string => `Transport from ${province}`,
  },
  ally: {
    which: 'Ally with which family?',
    title: (house: string): string => `Ally with ${house}`,
    comparison: (
      ruler: string,
      charisma: number,
      gems: number,
      ownCharisma: number,
      ownGems: number,
    ): string =>
      `${ruler} has ${charisma} Charisma and ${gems} Gems. Your ruler has ${ownCharisma} Charisma and ${ownGems} Gems.`,
    peace: (house: string, ally: string): string =>
      `Peace holds between ${house} and ${ally}.`,
    breakAlliance: 'Break the alliance?',
    breakOrReplace:
      'Break the alliance? Choose another house on the map to offer a new pact.',
  },
  negotiate: {
    where: 'Send an envoy where?',
    title: (province: string): string => `Send an envoy to ${province}`,
    missions: { defection: 'Defection', surrender: 'Surrender' },
    noOne: 'No one here will hear your envoy.',
    demand: (house: string, demander: string): string =>
      `Demand that ${house} yield all its lands and gems to ${demander}.`,
    candidate: (
      general: string,
      posting: string,
      war: number,
      charisma: number,
    ): string => `${general} — ${posting} · WAR ${war} CHA ${charisma}`,
    lordOf: (province: string): string => `lord of ${province}`,
    noProvince: 'no province',
  },
  infiltration: {
    agents: 'Your agents take the rest of the month.',
    sabotageWhere: 'Sabotage whose land?',
    sabotageTitle: (province: string): string => `Sabotage ${province}`,
    plunderWhere: 'Plunder whose land?',
    plunderTitle: (province: string): string => `Plunder ${province}`,
  },
  changeLord: {
    title: (province: string): string => `Change lord of ${province}`,
    you: 'You',
    vassal: 'Vassal',
    lord: 'Lord',
    noVassals: 'No vassals.',
    noLords: 'No lords to move.',
    noLord: 'No lord',
    lordFrom: (lord: string, province: string): string =>
      `${lord} — ${province}`,
    moveYourself: 'OK to move yourself?',
    whoShallRule: 'Who shall rule?',
  },
  entrust: {
    title: (province: string, lord: string): string =>
      `Entrust ${province} to Lord ${lord}`,
    modes: { entrust: 'Entrust', cancel: 'Cancel' },
  },
  search: {
    where: 'Spy on whose land?',
    title: (province: string): string => `Spy on ${province}`,
    cost: 'A spy takes 5 gold and the rest of the month.',
  },
};
