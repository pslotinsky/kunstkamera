import { TurnStartedEvent } from '@/core/events/TurnStartedEvent';

import type { Scene } from './Scene';
import type { Story } from './Story';
import { StoryGroup } from './StoryGroup';

export class CommandStories extends StoryGroup {
  public constructor() {
    super('Province commands');
  }

  public get stories(): readonly Story[] {
    return [
      this.story('Your turn', (scene) => this.startTurn(scene)),
      this.story('Your turn · full loyalty, monsters stationed', (scene) => {
        const home = scene.world.player.homeProvince;

        home.addDevelopment({ loyalty: 100 });
        scene.hire(home, 'Grimhides');
        this.startTurn(scene);
      }),
    ];
  }

  private startTurn(scene: Scene): void {
    const { turnQueue } = scene.world;
    const province = turnQueue.current;

    if (province) {
      scene.publish(new TurnStartedEvent(turnQueue.turnNumber, province));
    }
  }
}
