import { battle } from './battle';
import { commands } from './commands';
import { common } from './common';
import { game } from './game';
import { options } from './options';
import { reports } from './reports';
import { title } from './title';

export const en = { common, options, game, title, commands, reports, battle };

export type Catalog = typeof en;
