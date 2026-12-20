export const reports = {
  quote: (text: string): string => `“${text}”`,
  characteristics: {
    intelligence: 'Intelligence',
    war: 'War',
    charisma: 'Charisma',
  },

  announcements: {
    pending: (count: number): string => `${count} more to come`,
    theLord: 'the lord',
    nerithDetail: 'Available for one battle. No upkeep',
    rampage: (monster: string): string =>
      `The ${monster} went on a rampage, ravaging the land`,
    incidentTitle: (province: string, incident: string): string =>
      `${province} — ${incident}`,
    incidentLocation: (house: string, date: string): string =>
      `${house} · ${date}`,
    desertion: {
      unpaid: (unit: string, province: string): string =>
        `The ${unit} of ${province} went unpaid and deserted`,
      faithless: (unit: string, province: string): string =>
        `The ${unit} of ${province} lost faith in your family and deserted`,
    },
    artifact: {
      kicker: 'Artifact found',
      forCarrier: 'for whoever carries it',
      from: (province: string): string =>
        `Brought back by your spy from ${province}`,
      carry: 'Who will carry it?',
      give: 'Give',
    },
    role: {
      rules: (house: string): string => `Rules ${house}`,
      governs: (province: string): string => `Governs ${province}`,
      atCourt: 'At court',
    },
    succession: {
      kicker: (house: string): string => `Succession · ${house}`,
      title: 'Who takes the throne?',
      died: (ruler: string): string => `${ruler} has died of old age`,
      banished: (ruler: string): string =>
        `${ruler} has been banished from Aureth`,
      rule: (stat: string, charisma: number, fame: number): string =>
        `An heir with ${stat} ${charisma} or more keeps the house's Fame ${fame}; anyone else keeps half`,
      keeps: (heir: string, fame: number, capital: string): string =>
        `With ${heir} on the throne, the house keeps Fame ${fame} and rules from ${capital}`,
      halves: (heir: string, fame: number, capital: string): string =>
        `With ${heir} on the throne, the house's Fame falls to ${fame}, and it rules from ${capital}`,
    },
    verdict: {
      joined: (captor: string, general: string): string =>
        `${captor} recruited ${general}`,
      released: (captor: string, general: string): string =>
        `${captor} released ${general}`,
      banished: (captor: string, general: string): string =>
        `${captor} banished ${general}`,
      ransomed: (captor: string, general: string): string =>
        `${captor} ransomed ${general}`,
    },
    missions: {
      eyebrow: (mission: string, subject: string): string =>
        `${mission} · ${subject}`,
      alliance: 'Alliance',
      negotiation: 'Negotiations',
      sabotage: 'Sabotage',
      plunder: 'Plunder',
    },
    proposesAlliance: (ruler: string): string =>
      `${ruler} proposes an alliance`,
    accept: 'Accept',
    decline: 'Decline',
    reject: 'Reject',
    diedOfOldAge: (general: string): string => `${general} has died of old age`,
    offersToJoin: (general: string): string =>
      `${general} offers to join your court`,
    vassalRequests: [
      'I ask for a place at your court. My duty will be to you',
      'If you have a place for me, I am prepared to serve',
      'I would gladly put my skills to use in your service',
      'I have been looking for a new ruler to serve. Will you take me in?',
    ],
    rulerDied: (ruler: string, house: string): string =>
      `${ruler} of ${house} has died of old age`,
    rulerBanished: (ruler: string, house: string): string =>
      `${ruler} of ${house} is banished from Aureth`,
    takesThrone: (heir: string): string => `${heir} takes the throne`,
    yourHouseIsNoMore: 'Your house is no more',
    noHeir: (house: string): string => `${house} has no heir and is no more`,
    breakawayRules: (ruler: string, province: string, house: string): string =>
      `${ruler} now rules ${province} as ${house}`,
    gemPasses: (gem: string, house: string): string =>
      `${gem} passes to ${house}`,
    crown: 'Crown',
    heirAge: (age: number): string => `age ${age}`,
    allianceAccepted: (house: string, you: string): string =>
      `${house} accepts. Peace holds between ${you} and ${house}`,
    allianceRefused: (house: string): string =>
      `${house} will not ally with you`,
    allianceBroken: (house: string): string =>
      `The alliance with ${house} is broken`,
    staysLoyal: (general: string, house: string): string =>
      `${general} stays loyal to ${house}`,
    defected: (general: string, house: string, you: string): string =>
      `${general} has left ${house} for ${you}`,
    defectedWithProvince: (
      general: string,
      house: string,
      you: string,
      province: string,
    ): string =>
      `${general} has left ${house} for ${you}, and ${province} passes to ${you}`,
    refusesSurrender: (house: string): string => `${house} will not surrender`,
    yields: (house: string, you: string): string => `${house} yields to ${you}`,
    yieldsGems: (house: string, gems: readonly string[], you: string): string =>
      `${house} yields. ${gems.join(' and ')} ${gems.length > 1 ? 'pass' : 'passes'} to ${you}`,
    sabotage: {
      troops: 'Your agents cut down the troops',
      loyalty: 'Your agents turned the people against their lord',
      cultivation: 'Your agents destroyed the crops',
      protection: 'Your agents burned the walls',
    },
    sabotageFailed: 'Your agents were caught and wrecked nothing',
    plundered: 'Your agents looted the stores',
    plunderFailed: 'Your agents were caught and took nothing',
    rivalBrokeAlliance: (rival: string): string =>
      `${rival} has broken the alliance with you`,
    rivalSabotage: {
      troops: (rival: string): string =>
        `Agents from ${rival} cut down the troops`,
      loyalty: (rival: string): string =>
        `Agents from ${rival} turned the people against their lord`,
      cultivation: (rival: string): string =>
        `Agents from ${rival} destroyed the crops`,
      protection: (rival: string): string =>
        `Agents from ${rival} burned the walls`,
    },
    rivalAgentsCaught: (rival: string): string =>
      `Agents from ${rival} were caught`,
    rivalPlundered: (rival: string): string =>
      `Agents from ${rival} looted the stores`,
    turnedAwayEnvoys: (general: string, rival: string): string =>
      `${general} turned away the envoys of ${rival}`,
    defectedToRival: (general: string, rival: string): string =>
      `${general} has defected to ${rival}`,
    defectedToRivalWithProvince: (
      general: string,
      rival: string,
      province: string,
    ): string =>
      `${general} has defected to ${rival}, taking ${province} with him`,
  },

  battle: {
    battleFor: 'Battle for',
    victor: 'victor',
    defeated: 'defeated',
    surrendered: 'surrendered',
    captured: 'captured',
    troops: 'troops',
    food: 'food',
    attacks: (house: string, province: string): string =>
      `${house} attacks ${province}`,
    attacksHeld: (house: string, province: string, holder: string): string =>
      `${house} attacks ${province}, held by ${holder}`,
  },

  search: {
    eyebrow: (province: string): string => `Spy report · ${province}`,
    stationed: 'Fifth Units stationed there:',
    noUnits: 'No Fifth Units are stationed there',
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
      recruit: 'Recruit',
      release: 'Release',
      banish: 'Banish',
    },
    effects: {
      recruit: 'He joins your house',
      recruitRuler: (house: string): string =>
        `He joins you, and all of ${house} with him`,
      release: (house: string): string => `He returns to ${house}`,
      banish: 'He leaves Aureth for good',
    },
    obstacles: {
      fame: (required: number, house: string, fame: number): string =>
        `Needs fame ${required}. ${house} has ${fame}`,
      ruler: 'A ruler with heirs will not serve you',
    },
    yourPrisoner: (name: string): string => `${name} is your prisoner`,
    ransomFor: (name: string): string => `Ransom for ${name}`,
    willPay: (house: string): string =>
      `${house} will pay to have him back. Which do you ask for?`,
    amounts: {
      gold: (amount: number): string => `${amount} gold`,
      food: (amount: number): string => `${amount} food`,
    },
    youHave: (amount: number): string => `you have ${amount}`,
    demand: 'Demand',
    keep: 'Keep him',
    demands: {
      gold: (captor: string, amount: number): string =>
        `${captor} demands ${amount} Gold`,
      food: (captor: string, amount: number): string =>
        `${captor} demands ${amount} Food`,
    },
    paidFrom: {
      gold: (province: string, stock: number): string =>
        `Paid from ${province}, which holds ${stock} gold`,
      food: (province: string, stock: number): string =>
        `Paid from ${province}, which holds ${stock} food`,
    },
    pay: {
      gold: (amount: number): string => `Pay ${amount} Gold`,
      food: (amount: number): string => `Pay ${amount} Food`,
    },
    refuse: 'Refuse',
    ransomRefused: (house: string): string => `${house} refused the ransom`,
  },

  defense: {
    fight: 'Fight',
    retreat: 'Retreat',
    surrender: 'Surrender',
    fleeTo: 'Flee to',
    flee: 'Flee',
    attackOn: 'Attack on',
    unitPrompt: 'Which Fifth Unit joins the fight?',
    from: (province: string): string => `from ${province}`,
    governor: 'governor',
    garrison: 'garrison',
  },

  ending: {
    inspect: 'Inspect the final map',
    reopen: 'View ending',
    victory: 'Victory',
    defeat: 'Defeat',
    advisor: (name: string, title: string): string => `${name} ${title}`,
    unification: (house: string, ruler: string): string =>
      `${house} has united Aureth under ${ruler}. The island is yours`,
    lastProvinceLost: (house: string, ruler: string): string =>
      `${house} has lost its last province. ${ruler}'s campaign has ended`,
    lastProvinceLostTo: (house: string, ruler: string, rival: string): string =>
      `${house} has lost its last province to ${rival}. ${ruler}'s campaign has ended`,
    absorbed: (house: string, ruler: string): string =>
      `${house} has been absorbed. ${ruler} no longer leads an independent house`,
    absorbedInto: (house: string, ruler: string, rival: string): string =>
      `${house} has been absorbed into ${rival}. ${ruler} no longer leads an independent house`,
    diedWithoutHeir: (house: string, ruler: string): string =>
      `${ruler} died and left no eligible heir. ${house} has disbanded`,
    banishedWithoutHeir: (
      house: string,
      ruler: string,
      rival: string,
    ): string =>
      `${rival} banished ${ruler}, who left no eligible heir. ${house} has disbanded`,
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
      "Only a spy can count another house's Fifth Units. Send one with Search",
    noUnits: 'No Fifth Units stationed',
    noGems: 'No gems held',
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
    nothingUnsaved: 'Nothing will be lost',
    unsavedChanges: "This turn's changes are not saved and will be lost",
    unsavedTurns: (turns: number): string =>
      turns === 1
        ? 'Your last turn is not saved and will be lost'
        : `Your last ${turns} turns are not saved and will be lost`,
    saved: (slot: number): string => `Game saved to Slot ${slot}`,
    saveFailed: 'The game could not be saved',
  },
};
