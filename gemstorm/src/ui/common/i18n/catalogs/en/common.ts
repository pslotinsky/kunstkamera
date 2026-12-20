import { pluralEn } from '@/lib/string/pluralEn';

export const common = {
  yea: 'Yea',
  nay: 'Nay',
  back: 'Back',
  close: 'Close',
  continue: 'Continue',
  done: 'Done',
  neutral: 'Neutral',
  none: 'None',
  strength: 'Strength',
  date: (month: number, year: number): string => `Month ${month}, ${year}`,
  province: (number: number, name: string): string => `${number}:\u00A0${name}`,
  troops: (count: number): string =>
    `${count} ${pluralEn(count, 'troop', 'troops')}`,
  oneBattle: (strength: number): string => `${strength} · once`,
};
