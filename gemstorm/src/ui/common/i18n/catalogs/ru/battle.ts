import { pluralRu } from '@/lib/string/pluralRu';

import type { battle as source } from '../en/battle';

export const battle: typeof source = {
  retreat: 'Отступить',
  auto: 'Авто',
  fence: 'Частокол',
  wait: 'Ждать',
  skip: 'Пропустить',
  food: 'Провизия',
  versus: 'против',
  day: (day) => `День ${day}`,
  supplyDays: (days) => `${days} ${pluralRu(days, 'день', 'дня', 'дней')}`,
  chooseUnit: 'Какому отряду отдать приказ?',
  moveWhere: (unit, cell) => `${unit} на ${cell} — куда идти?`,
  moveOrStrike: (unit, cell) => `${unit} на ${cell} — идти или атаковать?`,
  strikeWhom: (unit, cell) => `${unit} на ${cell} — кого ударить?`,
  fenceWhere: (unit, cell) => `${unit} на ${cell} — где ставить частокол?`,
  fenceUp: 'Частокол построен.',
  fenceDown: 'Частокол разрушен.',
  couldNotManage: (unit) => `${unit} — дело не задалось.`,
  goHome: 'Покинуть поле боя и вернуться домой?',
  fleeTo: 'Покинуть поле боя и отступить в убежище:',
  handOver: 'Доверить остаток битвы компьютеру?',
  fightsAlone: (commander) => `${commander} ведёт бой без вас…`,
  moving: 'Войска на марше…',
  blowsFall: 'Сыплются удары…',
  enemyMoving: 'Враг выступает…',
};
