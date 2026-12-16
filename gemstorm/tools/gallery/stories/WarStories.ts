import { Army } from '@/core/domain/Army';
import { BattleOutcome } from '@/core/domain/BattleOutcome';
import { BattleSide } from '@/core/domain/BattleSide';
import type { DefenderAnswer } from '@/core/domain/DefensePolicy';
import { Invasion } from '@/core/domain/Invasion';
import { InvasionReport } from '@/core/domain/InvasionReport';
import type { Province } from '@/core/domain/Province';
import { BattleReportedEvent } from '@/core/events/BattleReportedEvent';
import { DefenseRequestedEvent } from '@/core/events/DefenseRequestedEvent';

import type { Scene } from './Scene';
import type { Story } from './Story';
import { StoryGroup } from './StoryGroup';

interface Force {
  readonly commander: string;
  readonly troops: number;
  readonly food: number;
  readonly remotelyCommanded?: boolean;
}

interface Assault {
  readonly source: string;
  readonly target: string;
  readonly attacker: Force;
  readonly defender: Force;
}

interface Aftermath {
  readonly answer: DefenderAnswer;
  readonly outcome?: BattleOutcome | undefined;
  readonly refuge?: Province | undefined;
}

const AVAR_ASSAULT: Assault = {
  source: 'Wintercairn',
  target: 'Pineward',
  attacker: { commander: 'Avar', troops: 120, food: 60 },
  defender: { commander: 'Marven', troops: 132, food: 145 },
};

const DARIAN_ASSAULT: Assault = {
  source: 'Rimewatch',
  target: 'Snowspire',
  attacker: { commander: 'Darian', troops: 140, food: 90 },
  defender: {
    commander: 'Avar',
    troops: 112,
    food: 128,
    remotelyCommanded: true,
  },
};

export class WarStories extends StoryGroup {
  public constructor() {
    super('War');
  }

  public get stories(): readonly Story[] {
    return [...this.reports, ...this.defenses];
  }

  private get reports(): readonly Story[] {
    return [
      this.story('Battle report · victory', (scene) =>
        this.reportBattle(scene, AVAR_ASSAULT, {
          answer: 'fight',
          outcome: new BattleOutcome({
            winner: BattleSide.attacker,
            reason: 'flag',
            days: 3,
            attackerSurvivors: 88,
            defenderSurvivors: 41,
          }),
        }),
      ),
      this.story('Battle report · defeat', (scene) =>
        this.reportBattle(scene, AVAR_ASSAULT, {
          answer: 'fight',
          outcome: new BattleOutcome({
            winner: BattleSide.defender,
            reason: 'rout',
            days: 4,
            attackerSurvivors: 0,
            defenderSurvivors: 97,
          }),
        }),
      ),
      this.story('Battle report · ruled from afar', (scene) =>
        this.reportBattle(scene, DARIAN_ASSAULT, {
          answer: 'fight',
          outcome: new BattleOutcome({
            winner: BattleSide.attacker,
            reason: 'flag',
            days: 2,
            attackerSurvivors: 118,
            defenderSurvivors: 52,
          }),
          refuge: scene.province('Whitehaven'),
        }),
      ),
      this.story('Battle report · retreat', (scene) =>
        this.reportBattle(scene, DARIAN_ASSAULT, {
          answer: 'retreat',
          refuge: scene.province('Whitehaven'),
        }),
      ),
      this.story('Battle report · surrender', (scene) =>
        this.reportBattle(scene, DARIAN_ASSAULT, { answer: 'surrender' }),
      ),
    ];
  }

  private get defenses(): readonly Story[] {
    return [
      this.story('Defense · governor', (scene) =>
        this.requestDefense(scene, scene.province('Whitehaven')),
      ),
      this.story('Defense · fifth units', (scene) => {
        const target = scene.province('Whitehaven');

        scene.hire(target, 'Lancers', 'Gargoyles', 'Grimhides');
        this.requestDefense(scene, target);
      }),
      this.story('Defense · many fifth units', (scene) => {
        const target = scene.province('Whitehaven');

        scene.hire(target, 'Lancers', 'Gargoyles', 'Grimhides', 'Skeletons');
        this.requestDefense(scene, target);
      }),
      this.story('Defense · ruled from afar', (scene) => {
        const target = scene.province('Snowspire');

        target.assignGovernor(undefined);
        this.requestDefense(scene, target);
      }),
    ];
  }

  private reportBattle(
    scene: Scene,
    assault: Assault,
    aftermath: Aftermath,
  ): void {
    const target = scene.province(assault.target);
    const attacker = this.muster(scene, assault.attacker);
    const defender = this.muster(scene, assault.defender);

    this.feed([attacker, defender], aftermath.outcome?.days ?? 0);
    scene.publish(
      new BattleReportedEvent(
        new InvasionReport({
          source: scene.province(assault.source),
          target,
          defending: target.family,
          attacker,
          defender,
          ...aftermath,
        }),
      ),
    );
  }

  private muster(scene: Scene, force: Force): Army {
    return new Army({ ...force, commander: scene.general(force.commander) });
  }

  private feed(armies: readonly Army[], days: number): void {
    Array.from({ length: days }).forEach(() => {
      armies.forEach((army) => {
        army.eat();
      });
    });
  }

  private requestDefense(scene: Scene, target: Province): void {
    const invasion = new Invasion({
      world: scene.world,
      source: scene.province('Rimewatch'),
      target,
      attacker: new Army({
        commander: scene.general('Darian'),
        troops: 120,
        food: 80,
      }),
    });

    invasion.muster();
    scene.publish(new DefenseRequestedEvent(invasion));
  }
}
