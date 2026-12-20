import { pluralRu } from '@/lib/string/pluralRu';

import type { reports as source } from '../en/reports';

export const reports: typeof source = {
  quote: (text) => `«${text}»`,
  characteristics: {
    intelligence: 'Ум',
    war: 'Бой',
    charisma: 'Харизма',
  },

  announcements: {
    pending: (count) =>
      `Ещё ${count} ${pluralRu(count, 'событие', 'события', 'событий')}`,
    theLord: 'лорд провинции',
    nerithDetail: 'Доступен на одну битву. Не требует содержания',
    rampage: (monster) => `Отряд «${monster}» впал в буйство и разорил край`,
    incidentTitle: (province, incident) => `${province} — ${incident}`,
    incidentLocation: (house, date) => `${house} · ${date}`,
    desertion: {
      unpaid: (unit, province) =>
        `Отряд «${unit}» из провинции ${province} не получил жалованья и дезертировал`,
      faithless: (unit, province) =>
        `Отряд «${unit}» из провинции ${province} утратил веру в ваш дом и дезертировал`,
    },
    artifact: {
      kicker: 'Найден артефакт',
      forCarrier: 'тому, кто его понесёт',
      from: (province) => `Добыт лазутчиком в провинции ${province}`,
      carry: 'Кому его вручить?',
      give: 'Вручить',
    },
    role: {
      rules: (house) => `Глава дома ${house}`,
      governs: (province) => `Управляет ${province}`,
      atCourt: 'При дворе',
    },
    succession: {
      kicker: (house) => `Престолонаследие · ${house}`,
      title: 'Кто взойдёт на трон?',
      died: (ruler) => `${ruler} умирает от старости`,
      banished: (ruler) => `${ruler} изгнан из Аурета`,
      rule: (_stat, charisma, fame) =>
        `Наследник с харизмой не ниже ${charisma} сохранит славу дома (${fame}); любой другой — лишь половину`,
      keeps: (heir, fame, capital) =>
        `${heir} на троне: слава дома остаётся ${fame}, столица — ${capital}`,
      halves: (heir, fame, capital) =>
        `${heir} на троне: слава дома падает до ${fame}, столица — ${capital}`,
    },
    verdict: {
      joined: (captor, general) =>
        `Дом ${captor} берёт на службу пленника: ${general}`,
      released: (captor, general) =>
        `Дом ${captor} отпускает пленника: ${general}`,
      banished: (captor, general) =>
        `Дом ${captor} изгоняет пленника: ${general}`,
      ransomed: (captor, general) =>
        `Дом ${captor} отпускает пленника за выкуп: ${general}`,
    },
    missions: {
      eyebrow: (mission, subject) => `${mission} · ${subject}`,
      alliance: 'Союз',
      negotiation: 'Переговоры',
      sabotage: 'Диверсия',
      plunder: 'Грабёж',
    },
    proposesAlliance: (ruler) => `${ruler} предлагает союз`,
    accept: 'Принять',
    decline: 'Отклонить',
    reject: 'Отказать',
    diedOfOldAge: (general) => `${general} умирает от старости`,
    offersToJoin: (general) => `${general} просит места при вашем дворе`,
    vassalRequests: [
      'Прошу места при вашем дворе. Отныне мой долг — служить вам',
      'Если для меня найдётся место, я буду служить вам',
      'Я охотно применю свои умения у вас на службе',
      'Я ищу нового правителя, чтобы служить ему. Примете ли вы меня?',
    ],
    rulerDied: (ruler, house) =>
      `${ruler} из дома ${house} умирает от старости`,
    rulerBanished: (ruler, house) =>
      `${ruler} из дома ${house} изгнан из Аурета`,
    takesThrone: (heir) => `${heir} восходит на трон`,
    yourHouseIsNoMore: 'Вашего дома больше нет',
    noHeir: (house) => `Дом ${house} остался без наследника и угас`,
    breakawayRules: (ruler, province, house) =>
      `${ruler} отныне правит провинцией ${province} как глава дома ${house}`,
    gemPasses: (gem, house) => `${gem} переходит к дому ${house}`,
    crown: 'Короновать',
    heirAge: (age) => `${age} ${pluralRu(age, 'год', 'года', 'лет')}`,
    allianceAccepted: (house, you) =>
      `Дом ${house} согласен. Между домами ${you} и ${house} воцаряется мир`,
    allianceRefused: (house) => `Дом ${house} отказывается от союза с вами`,
    allianceBroken: (house) => `Союз с домом ${house} расторгнут`,
    staysLoyal: (general, house) => `${general} хранит верность дому ${house}`,
    defected: (general) => `${general} переходит на вашу сторону`,
    defectedWithProvince: (general, house, you, province) =>
      `${general} покидает дом ${house} ради дома ${you}, и провинция ${province} переходит к дому ${you}`,
    refusesSurrender: (house) => `Дом ${house} не сдаётся`,
    yields: (house, you) => `Дом ${house} покоряется дому ${you}`,
    yieldsGems: (house, gems, you) =>
      `Дом ${house} покоряется. ${gems.join(' и ')} ${gems.length > 1 ? 'переходят' : 'переходит'} к дому ${you}`,
    sabotage: {
      troops: 'Ваши агенты перебили войска',
      loyalty: 'Ваши агенты восстановили народ против лорда',
      cultivation: 'Ваши агенты уничтожили посевы',
      protection: 'Ваши агенты сожгли стены',
    },
    sabotageFailed: 'Ваших агентов схватили; урона нет',
    plundered: 'Ваши агенты разграбили склады',
    plunderFailed: 'Ваших агентов схватили; добычи нет',
    rivalBrokeAlliance: (rival) => `Дом ${rival} расторг союз с вами`,
    rivalSabotage: {
      troops: (rival) => `Агенты дома ${rival} перебили войска`,
      loyalty: (rival) =>
        `Агенты дома ${rival} восстановили народ против лорда`,
      cultivation: (rival) => `Агенты дома ${rival} уничтожили посевы`,
      protection: (rival) => `Агенты дома ${rival} сожгли стены`,
    },
    rivalAgentsCaught: (rival) => `Агентов дома ${rival} схватили`,
    rivalPlundered: (rival) => `Агенты дома ${rival} разграбили склады`,
    turnedAwayEnvoys: (general, rival) =>
      `${general} отвергает послов дома ${rival}`,
    defectedToRival: (general, rival) =>
      `${general} переходит на сторону дома ${rival}`,
    defectedToRivalWithProvince: (general, rival, province) =>
      `${general} переходит на сторону дома ${rival} вместе с провинцией ${province}`,
  },

  battle: {
    battleFor: 'Битва',
    victor: 'победа',
    defeated: 'поражение',
    surrendered: 'капитуляция',
    captured: 'в плену',
    troops: 'войска',
    food: 'провизия',
    attacks: (house, province) =>
      `Дом ${house} нападает на провинцию ${province}`,
    attacksHeld: (house, province, holder) =>
      `Дом ${house} нападает на провинцию ${province}. Её удерживает ${holder}`,
  },

  search: {
    eyebrow: (province) => `Разведка · ${province}`,
    stationed: 'Там стоят пятые отряды:',
    noUnits: 'Пятых отрядов там нет',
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
      recruit: 'Принять на службу',
      release: 'Отпустить',
      banish: 'Изгнать',
    },
    effects: {
      recruit: 'Он вступит в ваш дом',
      recruitRuler: (house) => `Он перейдёт к вам, а с ним — весь дом ${house}`,
      release: (house) => `Он вернётся к дому ${house}`,
      banish: 'Он навсегда покинет Аурет',
    },
    obstacles: {
      fame: (required, house, fame) =>
        `Нужна слава ${required}. У дома ${house} — ${fame}`,
      ruler: 'Правитель с наследниками не станет вам служить',
    },
    yourPrisoner: (name) => `${name} — ваш пленник`,
    ransomFor: (name) => `Выкуп за пленника: ${name}`,
    willPay: (house) =>
      `Дом ${house} заплатит, чтобы вернуть его. Что потребовать?`,
    amounts: {
      gold: (amount) => `${amount} золота`,
      food: (amount) => `${amount} провизии`,
    },
    youHave: (amount) => `у вас ${amount}`,
    demand: 'Потребовать',
    keep: 'Не требовать',
    demands: {
      gold: (captor, amount) => `Дом ${captor} требует ${amount} золота`,
      food: (captor, amount) => `Дом ${captor} требует ${amount} провизии`,
    },
    paidFrom: {
      gold: (province, stock) =>
        `Платить будет ${province}, в казне которой ${stock} золота`,
      food: (province, stock) =>
        `Платить будет ${province}, в амбарах которой ${stock} провизии`,
    },
    pay: {
      gold: (amount) => `Заплатить ${amount} золота`,
      food: (amount) => `Отдать ${amount} провизии`,
    },
    refuse: 'Отказать',
    ransomRefused: (house) => `Дом ${house} отказался платить выкуп`,
  },

  defense: {
    fight: 'Биться',
    retreat: 'Отступить',
    surrender: 'Сдаться',
    fleeTo: 'Отступить в',
    flee: 'Отступить',
    unitPrompt: 'Какой пятый отряд вступит в бой?',
    attackOn: 'Нападение на',
    from: (province) => `из провинции ${province}`,
    governor: 'наместник',
    garrison: 'гарнизон',
  },

  ending: {
    inspect: 'Осмотреть итоговую карту',
    reopen: 'Итоги кампании',
    victory: 'Победа',
    defeat: 'Поражение',
    advisor: (name, title) => `${name}, ${title}`,
    unification: (house, ruler) =>
      `Дом ${house} объединил Аурет под предводительством ${ruler}. Остров ваш`,
    lastProvinceLost: (house, ruler) =>
      `Дом ${house} потерял последнюю провинцию. ${ruler} завершает свой поход`,
    lastProvinceLostTo: (house, ruler, rival) =>
      `Дом ${house} уступил последнюю провинцию дому ${rival}. ${ruler} завершает свой поход`,
    absorbed: (house, ruler) =>
      `Дом ${house} поглощён. ${ruler} больше не возглавляет независимый дом`,
    absorbedInto: (house, ruler, rival) =>
      `Дом ${house} поглощён домом ${rival}. ${ruler} больше не возглавляет независимый дом`,
    diedWithoutHeir: (house, ruler) =>
      `${ruler} погиб, не оставив достойного наследника. Дома ${house} больше не существует`,
    banishedWithoutHeir: (house, ruler, rival) =>
      `Дом ${rival} изгоняет правителя ${ruler}, у которого не осталось законных наследников. Дом ${house} распался`,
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
    intelligence: 'УМ',
    war: 'БОЙ',
    charisma: 'ХАР',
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
    house: 'При дворе',
    yes: 'Да',
    age: (age) => `${age} ${pluralRu(age, 'год', 'года', 'лет')}`,
    neutralProvince: (province) => `${province} · Нейтральная`,
    foreignUnits:
      'Лишь лазутчик может разведать пятые отряды чужого дома. Пошлите его командой «Поиск»',
    noUnits: 'Пятых отрядов нет',
    noGems: 'Самоцветов нет',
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
    nothingUnsaved: 'Ничего не будет потеряно',
    unsavedChanges: 'Изменения этого хода не сохранены и будут потеряны',
    unsavedTurns: (turns) =>
      turns === 1
        ? 'Последний ход не сохранён и будет потерян'
        : `Не сохранено ходов: ${turns}. Они будут потеряны`,
    saved: (slot) => `Игра сохранена в ячейку ${slot}`,
    saveFailed: 'Не удалось сохранить игру',
  },
};
