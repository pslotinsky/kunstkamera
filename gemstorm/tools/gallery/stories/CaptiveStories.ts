import { Captive } from '@/core/domain/Captive';
import type { Family } from '@/core/domain/Family';
import type { RansomCurrency } from '@/core/domain/Ransom';
import { BattleReportClosedEvent } from '@/ui/screens/StrategyScreen/BattleReport/BattleReportClosedEvent';

import type { Scene } from './Scene';
import type { Story } from './Story';
import { StoryGroup } from './StoryGroup';

interface Capture {
  readonly prisoner: string;
  readonly captor: string;
  readonly battlefield: string;
  readonly fame?: number;
  readonly ransom?: 'open' | RansomCurrency;
}

export class CaptiveStories extends StoryGroup {
  public constructor() {
    super('Captives');
  }

  public get stories(): readonly Story[] {
    return [
      this.story('Judgement', (scene) =>
        this.capture(scene, {
          prisoner: 'Marven',
          captor: 'Alderwyn',
          battlefield: 'Pineward',
          fame: 60,
        }),
      ),
      this.story('Judgement · fame too low', (scene) =>
        this.capture(scene, {
          prisoner: 'Marven',
          captor: 'Alderwyn',
          battlefield: 'Pineward',
          fame: 6,
        }),
      ),
      this.story('Judgement · ruler with heirs', (scene) =>
        this.capture(scene, {
          prisoner: 'Darian',
          captor: 'Alderwyn',
          battlefield: 'Rimewatch',
          fame: 60,
        }),
      ),
      this.story('Ransom demand', (scene) =>
        this.capture(scene, {
          prisoner: 'Marven',
          captor: 'Alderwyn',
          battlefield: 'Pineward',
          ransom: 'open',
        }),
      ),
      this.story('Ransom to pay', (scene) =>
        this.capture(scene, {
          prisoner: 'Beran',
          captor: scene.houseOf(scene.general('Darian')).name,
          battlefield: 'Rimewatch',
          ransom: 'gold',
        }),
      ),
    ];
  }

  private capture(scene: Scene, setup: Capture): void {
    const general = scene.general(setup.prisoner);
    const captor = scene.family(setup.captor);
    const captive = Captive.capture({
      general,
      house: scene.houseOf(general),
      captor,
      battlefield: scene.province(setup.battlefield),
    });

    if (setup.fame !== undefined) {
      this.setFame(captor, setup.fame);
    }

    if (setup.ransom === undefined) {
      captive.closeRansom();
    }

    if (setup.ransom === 'gold' || setup.ransom === 'food') {
      captive.demandRansom(setup.ransom);
    }

    scene.world.hold(captive);
    scene.publish(new BattleReportClosedEvent());
  }

  private setFame(family: Family, fame: number): void {
    family.loseFame(family.fame);
    family.gainFame(fame);
  }
}
