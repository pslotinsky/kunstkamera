import './style.scss';

import { GameSaves } from '@/core/saves/GameSaves';
import { AppControl } from '@/ui/app/App/AppControl';
import { SoundDirector } from '@/ui/app/SoundDirector';
import { AttackSprites } from '@/ui/common/AttackScene/sprites/AttackSprites';
import { localization } from '@/ui/common/i18n/i18n';
import { SoundBoard } from '@/ui/common/sound/SoundBoard';
import { SoundSettings } from '@/ui/common/sound/SoundSettings';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('#app mount point missing from index.html');
}

const sounds = new SoundBoard();
const sprites = new AttackSprites();

new SoundSettings(sounds).restore();

if (import.meta.env.DEV) {
  Object.assign(window, { sounds });
}
await localization.restore();

const saves = new GameSaves();
const director = new SoundDirector({ sounds });
let shell = new AppControl({ sounds, sprites, saves });

shell.mount(openHost(app));
director.listen();
localization.onChange(() => {
  const world = shell.world;

  shell.unmount();
  shell = new AppControl({
    sounds,
    sprites,
    saves,
    world,
    opening: world ? 'hidden' : 'options',
  });
  shell.mount(openHost(app));
});

function openHost(root: HTMLElement): HTMLElement {
  const host = document.createElement('div');

  host.style.display = 'contents';
  root.replaceChildren(host);

  return host;
}
