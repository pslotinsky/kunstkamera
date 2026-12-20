import type { options as source } from '../en/options';

export const options: typeof source = {
  heading: 'Настройки',
  allSounds: 'Все звуки',
  music: 'Музыка',
  soundEffects: 'Эффекты',
  language: 'Язык',
  playIntro: 'Показывать вступление',
  volume: (channel) => `Громкость: ${channel}`,
};
