import { pluralRu } from '@/lib/string/pluralRu';

import type { reports as source } from '../en/reports';

const warriors = (count: number): string =>
  `${count} ${pluralRu(count, 'воин', 'воина', 'воинов')}`;

export const reports: typeof source = {
  quote: (text) => `«${text}»`,
  characteristics: {
    intelligence: 'Ум',
    war: 'Бой',
    charisma: 'Харизма',
  },
  artifactEffect: (characteristic, bonus) => `${characteristic} +${bonus}`,

  announcements: {
    pending: (count) =>
      `Ещё ${count} ${pluralRu(count, 'событие', 'события', 'событий')}`,
    theLord: 'лорд провинции',
    nerithDetail: 'Доступен на одну битву. Не требует содержания.',
    rampage: (monster) => `Отряд «${monster}» впал в буйство и разорил край.`,
    incidentTitle: (province, incident) => `${province} — ${incident}`,
    incidentLocation: (house, date) => `${house} · ${date}`,
    desertion: {
      unpaid: (unit, province) =>
        `Отряд «${unit}» из провинции ${province} не получил жалованья и дезертировал.`,
      faithless: (unit, province) =>
        `Отряд «${unit}» из провинции ${province} утратил веру в ваш дом и дезертировал.`,
    },
    found: (province, artifact) =>
      `Ваш лазутчик вернулся из провинции ${province} с находкой: ${artifact}.`,
    itGoesTo: 'Кому отдать',
    take: 'Взять',
    verdict: {
      joined: (captor, general) =>
        `Дом ${captor} берёт на службу пленника: ${general}.`,
      released: (captor, general) =>
        `Дом ${captor} отпускает пленника: ${general}.`,
      banished: (captor, general) =>
        `Дом ${captor} изгоняет пленника: ${general}.`,
      ransomed: (captor, general) =>
        `Дом ${captor} отпускает пленника за выкуп: ${general}.`,
    },
    proposesAlliance: (ruler, house) =>
      `${ruler} из дома ${house} предлагает союз.`,
    accept: 'Принять',
    decline: 'Отклонить',
    reject: 'Отказать',
    diedOfOldAge: (general) => `${general} умирает от старости.`,
    offersToJoin: (general) => `${general} просит места при вашем дворе.`,
    vassalRequests: [
      'Прошу места при вашем дворе. Отныне мой долг — служить вам.',
      'Если для меня найдётся место, я буду служить вам.',
      'Я охотно применю свои умения у вас на службе.',
      'Я ищу нового правителя, чтобы служить ему. Примете ли вы меня?',
    ],
    rulerDied: (ruler, house) =>
      `${ruler} из дома ${house} умирает от старости.`,
    rulerBanished: (ruler, house) =>
      `${ruler} из дома ${house} уходит в изгнание прочь из Аурета.`,
    takesThrone: (heir) => `${heir} восходит на трон.`,
    yourHouseIsNoMore: 'Вашего дома больше нет.',
    noHeir: (house) => `Дом ${house} остался без наследника и угас.`,
    breakawayRules: (ruler, province, house) =>
      `${ruler} отныне правит провинцией ${province} как глава дома ${house}.`,
    gemPasses: (gem, house) => `${gem} переходит к дому ${house}.`,
    whoTakesThrone: (house) => `Кто взойдёт на трон дома ${house}?`,
    theHeir: 'Наследник',
    crown: 'Короновать',
    heirAge: (age) => `${age} ${pluralRu(age, 'год', 'года', 'лет')}`,
    allianceAccepted: (house, you) =>
      `Дом ${house} согласен. Между домами ${you} и ${house} воцаряется мир.`,
    allianceRefused: (house) => `Дом ${house} отказывается от союза с вами.`,
    allianceBroken: (house) => `Союз с домом ${house} расторгнут.`,
    staysLoyal: (general, house) => `${general} хранит верность дому ${house}.`,
    defected: (general, house, you) =>
      `${general} покидает дом ${house} ради дома ${you}.`,
    defectedWithProvince: (general, house, you, province) =>
      `${general} покидает дом ${house} ради дома ${you}, и провинция ${province} переходит к дому ${you}.`,
    refusesSurrender: (house) => `Дом ${house} не сдаётся.`,
    yields: (house, you) => `Дом ${house} покоряется дому ${you}.`,
    yieldsGems: (house, gems, you) =>
      `Дом ${house} покоряется. ${gems.join(' и ')} ${gems.length > 1 ? 'переходят' : 'переходит'} к дому ${you}.`,
    sabotage: {
      troops: (target) => `Ваши агенты перебили войска провинции ${target}.`,
      loyalty: (target) =>
        `Ваши агенты восстановили народ провинции ${target} против лорда.`,
      cultivation: (target) =>
        `Ваши агенты уничтожили посевы в провинции ${target}.`,
      protection: (target) => `Ваши агенты сожгли стены провинции ${target}.`,
    },
    sabotageFailed: (target) =>
      `Ваших агентов схватили в провинции ${target}; урона нет.`,
    plundered: (target, gold, food) =>
      `Ваши агенты разграбили провинцию ${target}: золото ${gold}, провизия ${food}.`,
    plunderFailed: (target) =>
      `Ваших агентов схватили в провинции ${target}, и они вернулись ни с чем.`,
    rivalBrokeAlliance: (rival) => `Дом ${rival} расторг союз с вами.`,
    rivalSabotage: {
      troops: (rival, target) =>
        `Агенты ${rival} перебили войска провинции ${target}.`,
      loyalty: (rival, target) =>
        `Агенты ${rival} восстановили народ провинции ${target} против лорда.`,
      cultivation: (rival, target) =>
        `Агенты ${rival} уничтожили посевы в провинции ${target}.`,
      protection: (rival, target) =>
        `Агенты ${rival} сожгли стены провинции ${target}.`,
    },
    rivalAgentsCaught: (rival, target) =>
      `Агентов дома ${rival} схватили в провинции ${target}.`,
    rivalPlundered: (rival, target, gold, food) =>
      `Агенты ${rival} разграбили провинцию ${target}: золото ${gold}, провизия ${food}.`,
    turnedAwayEnvoys: (general, rival) =>
      `${general} отвергает послов дома ${rival}.`,
    defectedToRival: (general, rival) =>
      `${general} переходит на сторону дома ${rival}.`,
    defectedToRivalWithProvince: (general, rival, province) =>
      `${general} переходит на сторону дома ${rival} вместе с провинцией ${province}.`,
  },

  battle: {
    battleFor: 'Битва',
    victor: 'победа',
    defeated: 'поражение',
    surrendered: 'капитуляция',
    captured: 'в плену',
    troops: 'войска',
    attacks: (house, province) =>
      `Дом ${house} нападает на провинцию ${province}.`,
    attacksHeld: (house, province, holder) =>
      `Дом ${house} нападает на провинцию ${province}. Её удерживает ${holder}.`,
  },

  search: {
    title: (province, house) => `Донесение лазутчика: ${province} (${house})`,
    noUnits: 'Пятых отрядов там нет.',
    strength: 'Сила',
  },

  captive: {
    outcome: {
      joined: (name) => `${name} вступает в ваш дом`,
      released: (name) => `${name} отправляется домой`,
      banished: (name) => `${name} навсегда покидает Аурет`,
      ransomed: (name) => `${name} возвращается ко двору после уплаты выкупа`,
    },
    disposals: {
      recruit: 'Принять на службу — взять в ваш дом',
      release: 'Отпустить — отправить домой',
      banish: 'Изгнать — выгнать прочь из Аурета, навсегда',
    },
    yourPrisoner: (name) => `${name} — ваш пленник`,
    chooseRansom: (name) => `Выкуп за пленника: ${name}`,
    demand: {
      gold: (amount) => `Потребовать ${amount} золота`,
      food: (amount) => `Потребовать ${amount} провизии`,
    },
    demands: {
      gold: (captor, amount) => `Дом ${captor} требует ${amount} золота`,
      food: (captor, amount) => `Дом ${captor} требует ${amount} провизии`,
    },
    pay: {
      gold: (amount) => `Заплатить ${amount} золота`,
      food: (amount) => `Отдать ${amount} провизии`,
    },
    refuse: 'Отказать',
    info: (name, house, war, charisma) =>
      `${name} из дома ${house} — Бой ${war}, Харизма ${charisma}`,
    ransomRefused: (house) => `Дом ${house} отказался платить выкуп`,
  },

  defense: {
    fight: 'Биться',
    retreat: 'Отступить',
    surrender: 'Сдаться',
    fifthUnit: 'Пятый отряд',
    fleeTo: 'Отступить в',
    flee: 'Отступить',
    attacked: (province) => `Нападение на провинцию ${province}`,
    marches: (commander, house, source, troops) =>
      `${commander} из дома ${house} выступает из провинции ${source}. Войско: ${warriors(troops)}.`,
    garrison: (province, troops, food) =>
      `${province}: войска — ${troops}, провизия — ${food}.`,
  },

  ending: {
    inspect: 'Осмотреть итоговую карту',
    reopen: 'Итоги кампании',
    victory: 'Победа',
    defeat: 'Поражение',
    advisor: (name, title) => `${name}, ${title}`,
    unification: (house, ruler) =>
      `Дом ${house} объединил Аурет под предводительством ${ruler}. Остров ваш.`,
    lastProvinceLost: (house, ruler) =>
      `Дом ${house} потерял последнюю провинцию. ${ruler} завершает свой поход.`,
    lastProvinceLostTo: (house, ruler, rival) =>
      `Дом ${house} уступил последнюю провинцию дому ${rival}. ${ruler} завершает свой поход.`,
    absorbed: (house, ruler) =>
      `Дом ${house} поглощён. ${ruler} больше не возглавляет независимый дом.`,
    absorbedInto: (house, ruler, rival) =>
      `Дом ${house} поглощён домом ${rival}. ${ruler} больше не возглавляет независимый дом.`,
    diedWithoutHeir: (house, ruler) =>
      `${ruler} погиб, не оставив достойного наследника. Дома ${house} больше не существует.`,
    banishedWithoutHeir: (house, ruler, rival) =>
      `Дом ${rival} изгоняет правителя ${ruler}, у которого не осталось законных наследников. Дом ${house} распался.`,
  },

  family: {
    tabs: {
      general: 'Полководцы',
      land: 'Земли',
      units: 'Пятые отряды',
      gems: 'Самоцветы',
    },
    statuses: {
      capital: 'Столица',
      remote: 'Правит удалённо',
      lorded: 'Лорд',
      entrusted: 'Поручена',
      unruled: '—',
    },
    ranks: {
      ruler: 'правитель',
      lord: 'лорд',
      vassal: 'вассал',
    },
    categories: {
      monster: 'чудовище',
      mercenary: 'наёмники',
    },
    intelligence: 'Ум',
    war: 'Бой',
    charisma: 'Харизма',
    kin: 'Родня',
    fame: 'Слава',
    province: 'Провинция',
    status: 'Статус',
    governor: 'Наместник',
    gold: 'Золото',
    food: 'Провизия',
    troops: 'Войска',
    cultivation: 'Земледелие',
    protection: 'Защита',
    loyalty: 'Верность',
    strength: 'Сила',
    house: 'Дом',
    yes: 'Да',
    age: (age) => `${age} ${pluralRu(age, 'год', 'года', 'лет')}`,
    neutralProvince: (province) => `${province} · Нейтральная`,
    foreignUnits:
      'Лишь лазутчик может разведать пятые отряды чужого дома. Пошлите его командой «Поиск».',
    noUnits: 'Пятых отрядов нет.',
    noGems: 'Самоцветов нет.',
    targetPrompt: 'Какую провинцию осмотреть?',
  },

  menu: {
    headings: {
      choices: 'Меню',
      slots: 'Сохранить игру',
      replace: 'Заменить сохранение?',
      confirm: 'Выйти в меню',
    },
    gameMenu: 'Игровое меню',
    resume: 'Продолжить',
    saveGame: 'Сохранить игру',
    options: 'Настройки',
    quitToTitle: 'Выйти в меню',
    replace: 'Заменить',
    quit: 'Выйти',
    quitWarning:
      'Вернуться в главное меню? Несохранённый прогресс будет потерян.',
    saved: (slot) => `Игра сохранена в ячейку ${slot}`,
    saveFailed: 'Не удалось сохранить игру.',
  },
};
