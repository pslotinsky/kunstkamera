import type { Army } from '@/core/domain/Army';
import type { Family } from '@/core/domain/Family';
import type { InvasionReport } from '@/core/domain/InvasionReport';
import { BattleReportedEvent } from '@/core/events/BattleReportedEvent';
import { TurnEndedEvent } from '@/core/events/TurnEndedEvent';
import { TurnHold } from '@/core/TurnHold';
import { Control } from '@/lib/Control';
import { FaceOffControl } from '@/ui/common/FaceOff/FaceOffControl';
import type { FaceOffSide, TallyRow } from '@/ui/common/FaceOff/FaceOffView';
import { localization } from '@/ui/common/i18n/i18n';

import { BattleReportClosedEvent } from './BattleReportClosedEvent';
import { BattleReportDismissedEvent } from './BattleReportDismissedEvent';
import {
  type BattleReportContext,
  type BattleReportControls,
  BattleReportView,
} from './BattleReportView';

interface Side {
  readonly army: Army;
  readonly family: Family | undefined;
  readonly survivors: number;
  readonly isVictor: boolean;
  readonly isCaptured: boolean;
  readonly hasSurrendered: boolean;
}

export class BattleReportControl extends Control<
  BattleReportView,
  BattleReportControls
> {
  private readonly turnHold: TurnHold;

  private isWar = false;

  public constructor(context: BattleReportContext) {
    super(BattleReportView, context, {
      faceOff: new FaceOffControl({ name: 'report' }),
    });
    this.turnHold = new TurnHold(context.events);
  }

  public showWar(report: InvasionReport): void {
    this.isWar = true;
    this.show(report);
  }

  protected override onMount(): void {
    this.context.events.subscribe(
      BattleReportedEvent,
      (event) => this.show(event.report),
      this.signal,
    );
    this.subscribe(BattleReportDismissedEvent, () => this.close());
  }

  private show(report: InvasionReport): void {
    this.turnHold.hold();
    this.soundOutcome(report);
    this.showFaceOff(report);
    this.view.showReport(report);
  }

  private showFaceOff(report: InvasionReport): void {
    const attacker = this.getAttackerSide(report);
    const defender = this.getDefenderSide(report);

    this.controls.faceOff.show({
      heading: localization.text.reports.battle.battleFor,
      province: report.target,
      attacker: this.describeSide(attacker),
      defender: this.describeSide(defender),
      rows: this.describeTally(report, attacker, defender),
    });
  }

  private getAttackerSide(report: InvasionReport): Side {
    return {
      army: report.attacker,
      family: report.source.family,
      survivors: report.attackerSurvivors,
      isVictor: report.isTaken,
      isCaptured: this.isCaptured(report, report.attacker),
      hasSurrendered: false,
    };
  }

  private getDefenderSide(report: InvasionReport): Side {
    return {
      army: report.defender,
      family: report.defending,
      survivors: report.defenderSurvivors,
      isVictor: !report.isTaken,
      isCaptured: this.isCaptured(report, report.defender),
      hasSurrendered: report.isSurrender,
    };
  }

  private isCaptured(report: InvasionReport, army: Army): boolean {
    return report.captive?.general.isEqual(army.commander) ?? false;
  }

  private describeSide(side: Side): FaceOffSide {
    return {
      commander: side.army.commander,
      family: side.family,
      showsHouse: side.army.remotelyCommanded,
      caption: this.describeOutcome(side),
      tone: side.isVictor ? 'victor' : 'defeated',
      isCaptured: side.isCaptured,
    };
  }

  private describeTally(
    report: InvasionReport,
    attacker: Side,
    defender: Side,
  ): readonly TallyRow[] {
    const messages = localization.text.reports.battle;
    const troops: TallyRow = {
      name: 'troops',
      label: messages.troops,
      attacker: {
        before: attacker.army.committedTroops,
        after: attacker.survivors,
      },
      defender: {
        before: defender.army.committedTroops,
        after: defender.survivors,
      },
    };
    const food: TallyRow = {
      name: 'food',
      label: messages.food,
      attacker: {
        before: attacker.army.committedFood,
        after: attacker.army.food,
      },
      defender: {
        before: defender.army.committedFood,
        after: defender.army.food,
      },
    };

    return report.isFought ? [troops, food] : [troops];
  }

  private describeOutcome(side: Side): string {
    const messages = localization.text.reports.battle;
    const defeat = side.hasSurrendered
      ? messages.surrendered
      : messages.defeated;

    return side.isVictor ? messages.victor : defeat;
  }

  private soundOutcome(report: InvasionReport): void {
    const { player } = this.context.world;

    if (report.hasSide(player)) {
      const isAttacker = report.source.family?.isEqual(player) ?? false;
      const isWon = isAttacker === report.isTaken;

      if (isWon) {
        this.context.sounds.playFanfare();
      } else {
        this.context.sounds.playDirge();
      }
    }
  }

  private close(): void {
    const { world, events } = this.context;

    this.view.hide();
    events.publish(new BattleReportClosedEvent());

    if (this.isWar) {
      this.isWar = false;
      events.publish(new TurnEndedEvent(world.turnQueue.turnNumber));
    }

    this.turnHold.release();
  }
}
