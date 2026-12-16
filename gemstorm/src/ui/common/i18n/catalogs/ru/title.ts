import { pluralRu } from '@/lib/string/pluralRu';

import type { title as source } from '../en/title';

export const title: typeof source = {
  screenLabel: 'Титульный экран Gemstorm',
  mainMenu: 'Главное меню',
  continue: 'Продолжить',
  newGame: 'Новая игра',
  loadGame: 'Загрузить игру',
  options: 'Настройки',
  load: 'Загрузить',
  storageUnavailable: 'Сохранённые игры недоступны в этом браузере',
  loadFailed: 'Не удалось загрузить эту сохранённую игру',
  continueDetails: (house, date) => `${house} · ${date}`,
  continueLabel: (house, date) => `Продолжить: дом ${house}, ${date}`,
  prologue: 'Пролог',
  pressAnyKey: 'Нажмите любую клавишу',
  pressAnyKeyToSkip: 'Нажмите любую клавишу, чтобы пропустить',
  developedBy: 'Разработано',
  story: {
    oath: '{Malrec} из дома {Varrengard} поклялся хранить семь самоцветов ради всего Аурета. Но он подчинил их силу своей воле, и остров застонал под его гнётом',
    storm:
      'И тогда грянула Самоцветная буря. Ветер и молнии вырвали самоцветы из его рук и разметали их по всему острову',
    dawn: 'Враждующие дома завладели павшими самоцветами и призвали своих стражей на битву. Война за Аурет началась',
  },
  slot: (number) => `Ячейка ${number}`,
  emptySlot: 'Свободная ячейка',
  slotStatus: {
    empty: 'Пусто',
    damaged: 'Сохранение повреждено',
    unsupported: 'Неподдерживаемая версия',
    unavailable: 'Хранилище недоступно',
  },
  savedAt: (moment) => `Сохранено ${moment}`,
  chooseScenario: 'Выбор сценария',
  chooseFamily: 'Выбор дома',
  chooseAdvisor: 'Выбор советника',
  next: 'Далее',
  begin: 'Начать',
  age: (years) => `${years} ${pluralRu(years, 'год', 'года', 'лет')}`,
  vassals: (count) =>
    `${count} ${pluralRu(count, 'вассал', 'вассала', 'вассалов')}`,
  stats: {
    intelligence: 'УМ',
    war: 'БОЙ',
    charisma: 'ХАР',
  },
  saying: (saying) => `«${saying}»`,
};
