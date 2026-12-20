import { AllianceOfferedEvent } from '@/core/events/AllianceOfferedEvent';
import { ArtifactFoundEvent } from '@/core/events/ArtifactFoundEvent';
import { GeneralDiedEvent } from '@/core/events/GeneralDiedEvent';
import { SearchReportedEvent } from '@/core/events/SearchReportedEvent';

import type { Scene } from './Scene';
import type { Story } from './Story';
import { StoryGroup } from './StoryGroup';

const CAPTURED_LORDS: readonly string[] = [
  'Voric',
  'Sarnic',
  'Nivren',
  'Halric',
  'Denric',
  'Tovren',
  'Drevan',
  'Jorven',
  'Heskar',
];

export class WorldStories extends StoryGroup {
  public constructor() {
    super('The world speaks');
  }

  public get stories(): readonly Story[] {
    return [
      this.story('Alliance offer', (scene) =>
        scene.publish(
          new AllianceOfferedEvent(
            scene.province('Rimewatch'),
            scene.family('Stormmere'),
          ),
        ),
      ),
      this.story('Notice · death', (scene) =>
        scene.publish(
          new GeneralDiedEvent(
            scene.general('Nemer'),
            scene.family('Alderwyn'),
          ),
        ),
      ),
      this.story('Spy report · nothing', (scene) =>
        scene.publish(new SearchReportedEvent(scene.province('Alderpass'), [])),
      ),
      this.story('Spy report · units', (scene) => {
        const target = scene.province('Fernholt');

        scene.hire(target, 'Lancers', 'Gargoyles');
        scene.publish(
          new SearchReportedEvent(target, scene.world.getFifthUnits(target)),
        );
      }),
      this.story('Artifact found', (scene) => this.announceArtifact(scene)),
      this.story('Artifact found · large house', (scene) => {
        scene.enlist(scene.family('Alderwyn'), ...CAPTURED_LORDS);
        this.announceArtifact(scene);
      }),
    ];
  }

  private announceArtifact(scene: Scene): void {
    scene.publish(
      new ArtifactFoundEvent(
        scene.province('Wintercairn'),
        scene.province('Rimewatch'),
        scene.artifact('Cinderbrand'),
      ),
    );
  }
}
