import { pluralRu } from '@/lib/string/pluralRu';

import type { commands as source } from '../en/commands';

const rate = (gold: number, food: number): string =>
  `за ${gold}\u00A0${pluralRu(gold, 'золотой', 'золотых', 'золотых')} — ${food}\u00A0${pluralRu(food, 'мера', 'меры', 'мер')} провизии`;

export const commands: typeof source = {
  panel: {
    menu: 'Меню',
    advisor: 'Советник',
    askAdvisor: (advisor) => `Спросить совета: ${advisor}`,
  },
  info: {
    selectProvince: 'Выберите провинцию',
    crest: (house) => `Герб: ${house}`,
    resources: 'Ресурсы',
    development: 'Развитие',
  },
  stats: {
    gold: 'Золото',
    food: 'Провизия',
    troops: 'Войска',
    loyalty: 'Верность',
    cultivation: 'Земледелие',
    protection: 'Защита',
  },
  turn: {
    skipTurn: 'Пропустить ход',
    caption: (turn, province) => `Ход ${turn}: ${province}`,
    victory: (house) => `Победа — ${house}`,
    defeat: (house) => `Поражение — ${house}`,
  },
  fractions: {
    some: 'Часть',
    half: 'Половина',
    most: 'Почти всё',
    all: 'Всё',
  },
  amounts: {
    troops: (min, max) => `Сколько войск (${min}–${max})?`,
    food: (min, max) => `Сколько провизии (${min}–${max})?`,
    gold: (min, max) => `Сколько золота (${min}–${max})?`,
  },
  whichProvince: 'Какая провинция?',
  bringFifthUnit: 'Взять пятый отряд?',
  attack: {
    where: 'Куда наступать?',
    title: (province) => `Поход на провинцию ${province}`,
    ordersFrom: (general) => `Приказ отдаёт: ${general}`,
    ledBy: (general) => `Во главе: ${general}`,
    figures: (gold, days) =>
      `Сборы: ${gold}\u00A0золота · провизии на\u00A0${days}\u00A0${pluralRu(days, 'день', 'дня', 'дней')}`,
  },
  ledger: {
    cost: 'Цена',
    troops: 'Войска',
    gold: 'Золото',
    food: 'Провизия',
    loyalty: 'Верность',
    youPay: 'Вы платите',
    youGet: 'Вы получаете',
    full: '(предел)',
    of: (total) => `из ${total}`,
    charisma: (name) => `Харизма: ${name}`,
    chance: (percent) => `· шанс ${percent}%`,
  },
  recruit: {
    title: 'Набор войск',
    notEnoughGold: 'Не хватает золота на набор',
  },
  moveTroops: {
    where: 'Куда перебросить войска?',
    title: (province) => `Переброска в провинцию ${province}`,
    claimTitle: (province) => `Переброска в провинцию ${province} (занять)`,
  },
  hireMonster: {
    title: 'Нанять чудище',
    modes: { hire: 'Нанять', dismiss: 'Распустить' },
    empty: {
      hire: 'Здесь некого нанять',
    },
    full: 'Места для нового отряда нет',
    forHire: 'Можно нанять',
    stationedHere: 'Стоят здесь',
    stationed: 'на постое',
    stationedCount: (count, limit) => `· на постое ${count} из ${limit}`,
    price: (gold) => `${gold} золота`,
    categories: { monster: 'Чудище', mercenary: 'Наёмники' },
    strength: 'Сила',
    cost: 'Цена',
    attackRange: 'Дальность атаки',
    preview: 'Облик',
  },
  develop: {
    prompt: (cost) => `Во что вложить ${cost} золота?`,
  },
  trade: {
    prices: {
      low: (gold, food) => `Цены низкие: ${rate(gold, food)}`,
      average: (gold, food) => `Цены обычные: ${rate(gold, food)}`,
      high: (gold, food) => `Цены высокие: ${rate(gold, food)}`,
    },
    directions: { buy: 'Купить', sell: 'Продать' },
    titles: { buy: 'Покупка провизии', sell: 'Продажа провизии' },
    sellRange: (min, max) => `Сколько провизии продать (${min}–${max})?`,
    buyRange: (min, max) => `Сколько золота потратить (${min}–${max})?`,
    unavailable: 'Торговля невозможна',
  },
  giveFood: {
    title: 'Раздать еду',
    prompt: 'Сколько еды раздать?',
    notEnough: 'Еды недостаточно',
  },
  transport: {
    directions: { send: 'Отправить', receive: 'Получить' },
    sendOrReceive: 'Отправить или получить?',
    questions: {
      send: 'Куда везти?',
      receive: 'Откуда везти?',
    },
    to: (province) => `Перевозка в провинцию ${province}`,
    from: (province) => `Перевозка из провинции ${province}`,
  },
  ally: {
    which: 'С каким домом заключить союз?',
    title: (house) => `Союз с домом ${house}`,
    comparison: (ruler, charisma, gems, ownCharisma, ownGems) =>
      `${ruler}: харизма ${charisma}, самоцветов: ${gems}. Ваш правитель: харизма ${ownCharisma}, самоцветов: ${ownGems}`,
    peace: (house, ally) => `Дома ${house} и ${ally} хранят мир`,
    breakAlliance: 'Разорвать союз?',
    breakOrReplace:
      'Разорвать союз? Выберите на карте другой дом, чтобы предложить новый договор',
  },
  negotiate: {
    where: 'Куда отправить посла?',
    title: (province) => `Посол в провинцию ${province}`,
    missions: { defection: 'Вербовка', surrender: 'Капитуляция' },
    noOne: 'Здесь никто не выслушает вашего посла',
    demand: (house, demander) =>
      `Потребовать, чтобы дом ${house} уступил все свои земли и самоцветы дому ${demander}`,
    candidate: (general, posting, war, charisma) =>
      `${general} — ${posting} · Бой\u00A0${war} · Хар\u00A0${charisma}`,
    lordOf: (province) => `лорд провинции ${province}`,
    noProvince: 'без провинции',
  },
  infiltration: {
    agents: 'Агенты будут заняты до конца месяца',
    sabotageWhere: 'Где учинить диверсию?',
    sabotageTitle: (province) => `Диверсия в провинции ${province}`,
    plunderWhere: 'Чьи земли разграбить?',
    plunderTitle: (province) => `Грабёж провинции ${province}`,
  },
  changeLord: {
    title: (province) => `Смена лорда в провинции ${province}`,
    you: 'Вы',
    vassal: 'Вассал',
    lord: 'Лорд',
    noVassals: 'Нет вассалов',
    noLords: 'Некого переместить',
    noLord: 'Нет лорда',
    lordFrom: (lord, province) => `${lord} — ${province}`,
    moveYourself: 'Переехать самому?',
    whoShallRule: 'Кому править?',
  },
  entrust: {
    title: (province) => `Поручить провинцию ${province}`,
    willRule: (lord, province) =>
      `Лорд ${lord} будет править провинцией ${province} сам, и отдавать ей приказы каждый месяц вам не придётся`,
    rules: (lord) =>
      `Лорд ${lord} правит здесь сам. Вернуть провинцию под ваши приказы?`,
    willRunItself: (province) =>
      `Провинция ${province} будет жить своим умом, и отдавать ей приказы каждый месяц вам не придётся`,
    runsItself: 'Провинция живёт своим умом. Вернуть её под ваши приказы?',
    actions: { entrust: 'Поручить', cancel: 'Вернуть' },
  },
  search: {
    where: 'Чьи земли разведать?',
    title: (province) => `Разведка провинции ${province}`,
    cost: 'Лазутчик стоит 5 золота и будет занят до конца месяца',
  },
};
