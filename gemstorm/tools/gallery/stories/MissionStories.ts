import { Resources } from '@/core/domain/Resources';
import {
  type MissionOutcome,
  MissionReportedEvent,
} from '@/core/events/MissionReportedEvent';

import type { Scene } from './Scene';
import type { Story } from './Story';
import { StoryGroup } from './StoryGroup';

export abstract class MissionStories extends StoryGroup {
  protected static readonly HOME = 'Wintercairn';
  protected static readonly RIVAL_SEAT = 'Rimewatch';
  protected static readonly LOOT = Resources.from({ gold: 40, food: 12 });

  protected constructor(
    title: string,
    private readonly origin: string,
  ) {
    super(title);
  }

  protected mission(
    name: string,
    describe: (scene: Scene) => MissionOutcome,
  ): Story {
    return this.story(name, (scene) =>
      scene.publish(
        new MissionReportedEvent(scene.province(this.origin), describe(scene)),
      ),
    );
  }
}
