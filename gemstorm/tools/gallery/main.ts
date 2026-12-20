import '@/style.scss';

import { GameSaves } from '@/core/saves/GameSaves';
import { localization } from '@/ui/common/i18n/i18n';
import { SoundBoard } from '@/ui/common/sound/SoundBoard';
import { SoundSettings } from '@/ui/common/sound/SoundSettings';

import { GalleryControl } from './Gallery/GalleryControl';
import { STORIES } from './stories';

const host = document.querySelector<HTMLDivElement>('#gallery');
if (!host) {
  throw new Error('#gallery mount point missing from index.html');
}

const sounds = new SoundBoard();

new SoundSettings(sounds).restore();
await localization.restore();

new GalleryControl({
  stories: STORIES,
  sounds,
  saves: new GameSaves(),
}).mount(host);
