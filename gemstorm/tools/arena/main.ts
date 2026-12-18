import '@/style.scss';

import { AttackSprites } from '@/ui/common/AttackScene/sprites/AttackSprites';

import { ArenaControl } from './Arena/ArenaControl';
import { Roster } from './sprites/Roster';

const host = document.querySelector<HTMLDivElement>('#arena');
if (!host) {
  throw new Error('#arena mount point missing from index.html');
}

const combatants = await new Roster().muster(new AttackSprites());

new ArenaControl({ combatants }).mount(host);
