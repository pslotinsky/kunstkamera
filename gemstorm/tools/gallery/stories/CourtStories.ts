import { Coronation } from '@/core/domain/Coronation';
import { Disbanding } from '@/core/domain/Disbanding';
import { SuccessionReportedEvent } from '@/core/events/SuccessionReportedEvent';

import type { Scene } from './Scene';
import type { Story } from './Story';
import { StoryGroup } from './StoryGroup';

export class CourtStories extends StoryGroup {
  public constructor() {
    super('Court');
  }

  public get stories(): readonly Story[] {
    return [
      this.story('Heir choice', (scene) =>
        this.reportDeath(scene, ['Beran', 'Nemer', 'Rhovan']),
      ),
      this.story('Heir choice · four heirs', (scene) =>
        this.reportDeath(scene, ['Beran', 'Nemer', 'Rhovan', 'Tharen']),
      ),
      this.story('Rival ruler dies', (scene) =>
        this.reportRivalCoronation(scene),
      ),
      this.story('Rival house falls', (scene) =>
        this.reportRivalHouseFalls(scene),
      ),
    ];
  }

  private reportDeath(scene: Scene, heirs: readonly string[]): void {
    const family = scene.family('Alderwyn');

    scene.publish(
      new SuccessionReportedEvent(
        new Coronation({
          family,
          deposed: scene.general('Avar'),
          heirs: heirs.map((name) => scene.general(name)),
          provinces: scene.world.map.getFamilyProvinces(family),
        }),
        'death',
      ),
    );
  }

  private reportRivalCoronation(scene: Scene): void {
    const family = scene.family('Stormmere');
    const coronation = new Coronation({
      family,
      deposed: family.ruler,
      heirs: scene.world.getHeirs(family),
      provinces: scene.world.map.getFamilyProvinces(family),
    });

    coronation.crown(coronation.heirs[0]!);
    scene.publish(new SuccessionReportedEvent(coronation, 'death'));
  }

  private reportRivalHouseFalls(scene: Scene): void {
    const family = scene.family('Greyfen');
    const heir = scene.family('Alderwyn');

    scene.publish(
      new SuccessionReportedEvent(
        new Disbanding({
          family,
          deposed: family.ruler,
          provinces: scene.world.map.getFamilyProvinces(family),
          breakaways: [],
          inheritances: family.gems.map((gem) => ({ gem, family: heir })),
        }),
        'banishment',
      ),
    );
  }
}
