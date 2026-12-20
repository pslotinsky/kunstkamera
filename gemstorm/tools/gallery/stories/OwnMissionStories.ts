import { MissionStories } from './MissionStories';
import type { Story } from './Story';

export class OwnMissionStories extends MissionStories {
  public constructor() {
    super('Your missions', MissionStories.HOME);
  }

  public get stories(): readonly Story[] {
    return [
      this.mission('Alliance accepted', (scene) => ({
        kind: 'alliance',
        family: scene.family('Stormmere'),
        accepted: true,
      })),
      this.mission('Alliance refused', (scene) => ({
        kind: 'alliance',
        family: scene.family('Stormmere'),
        accepted: false,
      })),
      this.mission('Alliance broken', (scene) => ({
        kind: 'break',
        family: scene.family('Stormmere'),
      })),
      this.mission('Lord won over with his province', (scene) => ({
        kind: 'defection',
        general: scene.general('Ruskarn'),
        family: scene.family('Stormmere'),
        province: scene.province(MissionStories.RIVAL_SEAT),
        persuaded: true,
      })),
      this.mission('Lord won over', (scene) => ({
        kind: 'defection',
        general: scene.general('Ruskarn'),
        family: scene.family('Stormmere'),
        province: undefined,
        persuaded: true,
      })),
      this.mission('Lord stays loyal', (scene) => ({
        kind: 'defection',
        general: scene.general('Ruskarn'),
        family: scene.family('Stormmere'),
        province: undefined,
        persuaded: false,
      })),
      this.mission('House yields its gems', (scene) => ({
        kind: 'surrender',
        family: scene.family('Greyfen'),
        gems: scene.family('Greyfen').gems,
        yielded: true,
      })),
      this.mission('House refuses to yield', (scene) => ({
        kind: 'surrender',
        family: scene.family('Greyfen'),
        gems: [],
        yielded: false,
      })),
      this.mission('Sabotage', (scene) => ({
        kind: 'sabotage',
        target: scene.province(MissionStories.RIVAL_SEAT),
        damage: 'troops',
      })),
      this.mission('Sabotage · neutral land', (scene) => ({
        kind: 'sabotage',
        target: scene.province('Alderpass'),
        damage: 'cultivation',
      })),
      this.mission('Sabotage failed', (scene) => ({
        kind: 'sabotage',
        target: scene.province(MissionStories.RIVAL_SEAT),
        damage: undefined,
      })),
      this.mission('Plunder', (scene) => ({
        kind: 'plunder',
        target: scene.province('Pineward'),
        loot: MissionStories.LOOT,
      })),
      this.mission('Plunder failed', (scene) => ({
        kind: 'plunder',
        target: scene.province('Pineward'),
        loot: undefined,
      })),
    ];
  }
}
