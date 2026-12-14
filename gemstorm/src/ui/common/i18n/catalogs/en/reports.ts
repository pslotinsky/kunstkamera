export const reports = {
  quote: (text: string): string => `“${text}”`,
  characteristics: {
    intelligence: 'Intelligence',
    war: 'War',
    charisma: 'Charisma',
  },
  artifactEffect: (characteristic: string, bonus: number): string =>
    `${characteristic} +${bonus}`,

  announcements: {
    pending: (count: number): string => `${count} more to come`,
    theLord: 'the lord',
    nerithDetail: 'Available for one battle. No upkeep.',
    rampage: (monster: string): string =>
      `The ${monster} went on a rampage, ravaging the land.`,
    incidentTitle: (province: string, incident: string): string =>
      `${province} — ${incident}`,
    incidentLocation: (house: string, date: string): string =>
      `${house} · ${date}`,
    desertion: {
      unpaid: (unit: string, province: string): string =>
        `The ${unit} of ${province} went unpaid and deserted.`,
      faithless: (unit: string, province: string): string =>
        `The ${unit} of ${province} lost faith in your family and deserted.`,
    },
    found: (province: string, artifact: string): string =>
      `Your spy came back from ${province} with the ${artifact}.`,
    itGoesTo: 'It goes to',
    take: 'Take',
    verdict: {
      joined: (captor: string, general: string): string =>
        `${captor} recruited ${general}.`,
      released: (captor: string, general: string): string =>
        `${captor} released ${general}.`,
      banished: (captor: string, general: string): string =>
        `${captor} banished ${general}.`,
      ransomed: (captor: string, general: string): string =>
        `${captor} ransomed ${general}.`,
    },
    proposesAlliance: (ruler: string, house: string): string =>
      `${ruler} of ${house} proposes an alliance.`,
    accept: 'Accept',
    decline: 'Decline',
    reject: 'Reject',
    diedOfOldAge: (general: string): string =>
      `${general} has died of old age.`,
    offersToJoin: (general: string): string =>
      `${general} offers to join your court.`,
    vassalRequests: [
      'I ask for a place at your court. My duty will be to you.',
      'If you have a place for me, I am prepared to serve.',
      'I would gladly put my skills to use in your service.',
      'I have been looking for a new ruler to serve. Will you take me in?',
    ],
    rulerDied: (ruler: string, house: string): string =>
      `${ruler} of ${house} has died of old age.`,
    rulerBanished: (ruler: string, house: string): string =>
      `${ruler} of ${house} is banished from Aureth.`,
    takesThrone: (heir: string): string => `${heir} takes the throne.`,
    yourHouseIsNoMore: 'Your house is no more.',
    noHeir: (house: string): string => `${house} has no heir and is no more.`,
    breakawayRules: (ruler: string, province: string, house: string): string =>
      `${ruler} now rules ${province} as ${house}.`,
    gemPasses: (gem: string, house: string): string =>
      `${gem} passes to ${house}.`,
    whoTakesThrone: (house: string): string =>
      `Who takes the throne of ${house}?`,
    theHeir: 'The heir',
    crown: 'Crown',
    heirAge: (age: number): string => `age ${age}`,
    allianceAccepted: (house: string, you: string): string =>
      `${house} accepts. Peace holds between ${you} and ${house}.`,
    allianceRefused: (house: string): string =>
      `${house} will not ally with you.`,
    allianceBroken: (house: string): string =>
      `The alliance with ${house} is broken.`,
    staysLoyal: (general: string, house: string): string =>
      `${general} stays loyal to ${house}.`,
    defected: (general: string, house: string, you: string): string =>
      `${general} has left ${house} for ${you}.`,
    defectedWithProvince: (
      general: string,
      house: string,
      you: string,
      province: string,
    ): string =>
      `${general} has left ${house} for ${you}, and ${province} passes to ${you}.`,
    refusesSurrender: (house: string): string => `${house} will not surrender.`,
    yields: (house: string, you: string): string =>
      `${house} yields to ${you}.`,
    yieldsGems: (house: string, gems: readonly string[], you: string): string =>
      `${house} yields. ${gems.join(' and ')} ${gems.length > 1 ? 'pass' : 'passes'} to ${you}.`,
    sabotage: {
      troops: (target: string): string =>
        `Your agents cut down the troops of ${target}.`,
      loyalty: (target: string): string =>
        `Your agents turned the people against the lord of ${target}.`,
      cultivation: (target: string): string =>
        `Your agents destroyed crops in ${target}.`,
      protection: (target: string): string =>
        `Your agents burned the walls of ${target}.`,
    },
    sabotageFailed: (target: string): string =>
      `Your agents were caught in ${target} and wrecked nothing.`,
    plundered: (target: string, gold: number, food: number): string =>
      `Your agents plundered ${target}: ${gold} gold, ${food} food.`,
    plunderFailed: (target: string): string =>
      `Your agents were caught in ${target} and came back empty-handed.`,
    rivalBrokeAlliance: (rival: string): string =>
      `${rival} has broken the alliance with you.`,
    rivalSabotage: {
      troops: (rival: string, target: string): string =>
        `Agents from ${rival} cut down the troops of ${target}.`,
      loyalty: (rival: string, target: string): string =>
        `Agents from ${rival} turned the people against the lord of ${target}.`,
      cultivation: (rival: string, target: string): string =>
        `Agents from ${rival} destroyed crops in ${target}.`,
      protection: (rival: string, target: string): string =>
        `Agents from ${rival} burned the walls of ${target}.`,
    },
    rivalAgentsCaught: (rival: string, target: string): string =>
      `Agents from ${rival} were caught in ${target}.`,
    rivalPlundered: (
      rival: string,
      target: string,
      gold: number,
      food: number,
    ): string =>
      `Agents from ${rival} plundered ${target}: ${gold} gold, ${food} food.`,
    turnedAwayEnvoys: (general: string, rival: string): string =>
      `${general} turned away the envoys of ${rival}.`,
    defectedToRival: (general: string, rival: string): string =>
      `${general} has defected to ${rival}.`,
    defectedToRivalWithProvince: (
      general: string,
      rival: string,
      province: string,
    ): string =>
      `${general} has defected to ${rival}, taking ${province} with him.`,
  },

  battle: {
    battleFor: 'Battle for',
    victor: 'victor',
    defeated: 'defeated',
    surrendered: 'surrendered',
    captured: 'captured',
    troops: 'troops',
    attacks: (house: string, province: string): string =>
      `${house} attacks ${province}.`,
    attacksHeld: (house: string, province: string, holder: string): string =>
      `${house} attacks ${province}, held by ${holder}.`,
  },

  search: {
    title: (province: string, house: string): string =>
      `Spy report: ${province} (${house})`,
    noUnits: 'No Fifth Units stationed there.',
    strength: 'Strength',
  },

  captive: {
    outcome: {
      joined: (name: string): string => `${name} joins your house`,
      released: (name: string): string => `${name} is sent home`,
      banished: (name: string): string => `${name} is banished from Aureth`,
      ransomed: (name: string): string =>
        `${name} returns to court after payment`,
    },
    disposals: {
      recruit: 'Recruit — take him into your house',
      release: 'Release — send him home',
      banish: 'Banish — out of Aureth, for good',
    },
    yourPrisoner: (name: string): string => `${name} is your prisoner`,
    chooseRansom: (name: string): string => `Choose a ransom for ${name}`,
    demand: {
      gold: (amount: number): string => `Demand ${amount} Gold`,
      food: (amount: number): string => `Demand ${amount} Food`,
    },
    demands: {
      gold: (captor: string, amount: number): string =>
        `${captor} demands ${amount} Gold`,
      food: (captor: string, amount: number): string =>
        `${captor} demands ${amount} Food`,
    },
    pay: {
      gold: (amount: number): string => `Pay ${amount} Gold`,
      food: (amount: number): string => `Pay ${amount} Food`,
    },
    refuse: 'Refuse',
    info: (
      name: string,
      house: string,
      war: number,
      charisma: number,
    ): string => `${name} of ${house} — WAR ${war}, CHA ${charisma}`,
    ransomRefused: (house: string): string => `${house} refused the ransom`,
  },

  defense: {
    fight: 'Fight',
    retreat: 'Retreat',
    surrender: 'Surrender',
    fifthUnit: 'Fifth Unit',
    fleeTo: 'Flee to',
    flee: 'Flee',
    attacked: (province: string): string => `${province} is attacked`,
    marches: (
      commander: string,
      house: string,
      source: string,
      troops: number,
    ): string =>
      `${commander} of ${house} marches from ${source} with ${troops} troops.`,
    garrison: (province: string, troops: number, food: number): string =>
      `${province}: ${troops} troops, ${food} food.`,
  },

  ending: {
    inspect: 'Inspect the final map',
    reopen: 'View ending',
    victory: 'Victory',
    defeat: 'Defeat',
    advisor: (name: string, title: string): string => `${name} ${title}`,
    unification: (house: string, ruler: string): string =>
      `${house} has united Aureth under ${ruler}. The island is yours.`,
    lastProvinceLost: (house: string, ruler: string): string =>
      `${house} has lost its last province. ${ruler}'s campaign has ended.`,
    lastProvinceLostTo: (house: string, ruler: string, rival: string): string =>
      `${house} has lost its last province to ${rival}. ${ruler}'s campaign has ended.`,
    absorbed: (house: string, ruler: string): string =>
      `${house} has been absorbed. ${ruler} no longer leads an independent house.`,
    absorbedInto: (house: string, ruler: string, rival: string): string =>
      `${house} has been absorbed into ${rival}. ${ruler} no longer leads an independent house.`,
    diedWithoutHeir: (house: string, ruler: string): string =>
      `${ruler} died and left no eligible heir. ${house} has disbanded.`,
    banishedWithoutHeir: (
      house: string,
      ruler: string,
      rival: string,
    ): string =>
      `${rival} banished ${ruler}, who left no eligible heir. ${house} has disbanded.`,
  },

  family: {
    tabs: {
      general: 'General',
      land: 'Land',
      units: 'Fifth Units',
      gems: 'Gems',
    },
    statuses: {
      capital: 'Capital',
      remote: 'Ruled remotely',
      lorded: 'Lord',
      entrusted: 'Entrusted',
      unruled: '—',
    },
    ranks: {
      ruler: 'ruler',
      lord: 'lord',
      vassal: 'vassal',
    },
    categories: {
      monster: 'monster',
      mercenary: 'mercenary',
    },
    intelligence: 'INT',
    war: 'WAR',
    charisma: 'CHA',
    kin: 'Kin',
    fame: 'Fame',
    province: 'Province',
    status: 'Status',
    governor: 'Governor',
    gold: 'Gold',
    food: 'Food',
    troops: 'Troops',
    cultivation: 'Cultivation',
    protection: 'Protection',
    loyalty: 'Loyalty',
    strength: 'Strength',
    house: 'House',
    yes: 'Yes',
    age: (age: number): string => `Age ${age}`,
    neutralProvince: (province: string): string => `${province} · Neutral`,
    foreignUnits:
      "Only a spy can count another house's Fifth Units. Send one with Search.",
    noUnits: 'No Fifth Units stationed.',
    noGems: 'No gems held.',
    targetPrompt: 'View which province?',
  },

  menu: {
    headings: {
      choices: 'Menu',
      slots: 'Save Game',
      replace: 'Replace saved game?',
      confirm: 'Quit to Title',
    },
    gameMenu: 'Game menu',
    resume: 'Resume',
    saveGame: 'Save Game',
    options: 'Options',
    quitToTitle: 'Quit to Title',
    replace: 'Replace',
    quit: 'Quit',
    quitWarning: 'Return to the title? Unsaved progress will be lost.',
    saved: (slot: number): string => `Game saved to Slot ${slot}`,
    saveFailed: 'The game could not be saved.',
  },
};
