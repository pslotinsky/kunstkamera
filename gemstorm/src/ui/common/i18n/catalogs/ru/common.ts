import { pluralRu } from '@/lib/string/pluralRu';

import type { common as source } from '../en/common';

export const common: typeof source = {
  yea: 'Исполнить',
  nay: 'Отмена',
  back: 'Назад',
  close: 'Закрыть',
  continue: 'Далее',
  done: 'Готово',
  neutral: 'Нейтральная',
  none: 'Нет',
  strength: 'Сила',
  date: (month, year) => `Месяц ${month}, год ${year}`,
  province: (number, name) => `${number}:\u00A0${name}`,
  troops: (count) => `${count} ${pluralRu(count, 'боец', 'бойца', 'бойцов')}`,
  oneBattle: (strength) => `${strength} · разово`,
};
