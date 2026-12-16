import { MissionStories } from './MissionStories';
import type { Story } from './Story';

export class RivalMissionStories extends MissionStories {
  public constructor() {
    super('Rival missions', MissionStories.RIVAL_SEAT);
  }

  public get stories(): readonly Story[] {
    return [
      this.mission('Alliance broken', (scene) => ({
        kind: 'break',
        family: scene.family('Alderwyn'),
      })),
      this.mission('Your lord won over', (scene) => ({
        kind: 'defection',
        general: scene.general('Beran'),
        family: scene.family('Alderwyn'),
        province: scene.province('Snowspire'),
        persuaded: true,
      })),
      this.mission('Your lord stays loyal', (scene) => ({
        kind: 'defection',
        general: scene.general('Beran'),
        family: scene.family('Alderwyn'),
        province: undefined,
        persuaded: false,
      })),
      this.mission('Sabotage', (scene) => ({
        kind: 'sabotage',
        target: scene.province('Snowspire'),
        damage: 'loyalty',
      })),
      this.mission('Agents caught', (scene) => ({
        kind: 'sabotage',
        target: scene.province('Snowspire'),
        damage: undefined,
      })),
      this.mission('Plunder', (scene) => ({
        kind: 'plunder',
        target: scene.province('Snowspire'),
        loot: MissionStories.LOOT,
      })),
    ];
  }
}
