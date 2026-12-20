import { CommandExecutor } from '@/core/CommandExecutor';
import { DefendCommand } from '@/core/commands/DefendCommand';
import type { DefenderAnswer } from '@/core/domain/DefensePolicy';
import type { DefenseChoice, Invasion } from '@/core/domain/Invasion';
import type { Province } from '@/core/domain/Province';
import { DefenseRequestedEvent } from '@/core/events/DefenseRequestedEvent';
import { TurnEndedEvent } from '@/core/events/TurnEndedEvent';
import { TurnHold } from '@/core/TurnHold';
import { Control } from '@/lib/Control';
import { DropdownControl } from '@/ui/common/Dropdown/DropdownControl';
import {
  findOptionProvince,
  toProvinceOptions,
} from '@/ui/common/Dropdown/dropdown-options';
import { FaceOffControl } from '@/ui/common/FaceOff/FaceOffControl';
import { FifthUnitPickerControl } from '@/ui/common/FifthUnitPicker/FifthUnitPickerControl';
import { localization } from '@/ui/common/i18n/i18n';
import { TargetingEndedEvent } from '@/ui/screens/StrategyScreen/ProvinceCommands/TargetingEndedEvent';
import { TargetingStartedEvent } from '@/ui/screens/StrategyScreen/ProvinceCommands/TargetingStartedEvent';

import { AnswerChosenEvent } from './AnswerChosenEvent';
import {
  DEFENSE_HEADING_ID,
  type DefenseDialogContext,
  type DefenseDialogControls,
  DefenseDialogView,
} from './DefenseDialogView';
import { RefugeCancelledEvent } from './RefugeCancelledEvent';
import { RefugeConfirmedEvent } from './RefugeConfirmedEvent';

export class DefenseDialogControl extends Control<
  DefenseDialogView,
  DefenseDialogControls
> {
  private readonly executor: CommandExecutor;
  private readonly defend: DefendCommand;
  private readonly turnHold: TurnHold;

  private invasion?: Invasion | undefined;
  private picking = false;

  public constructor(context: DefenseDialogContext) {
    super(DefenseDialogView, context, {
      faceOff: new FaceOffControl({
        name: 'defense',
        headingId: DEFENSE_HEADING_ID,
      }),
      unit: new FifthUnitPickerControl({ name: 'unit', canLeaveEmpty: false }),
      refuge: new DropdownControl({ name: 'refuge' }),
    });
    this.executor = new CommandExecutor(context);
    this.defend = new DefendCommand(context);
    this.turnHold = new TurnHold(context.events);
  }

  public get isPicking(): boolean {
    return this.picking;
  }

  public pickRefuge(province: Province): void {
    if (this.picking && this.invasion?.refuges.includes(province)) {
      this.controls.refuge.setValue(String(province.number));
    }
  }

  protected override onMount(): void {
    this.context.events.subscribe(
      DefenseRequestedEvent,
      (event) => this.open(event.invasion),
      this.signal,
    );
    this.subscribe(AnswerChosenEvent, (event) => this.answer(event.answer));
    this.subscribe(RefugeConfirmedEvent, () => this.flee());
    this.subscribe(RefugeCancelledEvent, () => this.stepBack());
  }

  private open(invasion: Invasion): void {
    this.invasion = invasion;
    this.turnHold.hold();
    this.showFaceOff(invasion);
    this.offerUnits(invasion);
    this.view.askForAnswer(invasion);
  }

  private showFaceOff(invasion: Invasion): void {
    const { attacker, defender, source, target } = invasion;
    const messages = localization.text.reports.defense;
    const labels = localization.text.reports.battle;

    this.controls.faceOff.show({
      heading: messages.attackOn,
      province: target,
      attacker: {
        commander: attacker.commander,
        family: source.family,
        showsHouse: false,
        caption: messages.from(localization.name(source.name)),
        tone: 'neutral',
      },
      defender: {
        commander: defender.commander,
        family: target.family,
        showsHouse: defender.remotelyCommanded,
        caption: defender.remotelyCommanded
          ? messages.garrison
          : messages.governor,
        tone: 'neutral',
      },
      rows: [
        {
          name: 'troops',
          label: labels.troops,
          attacker: { before: attacker.troops },
          defender: { before: defender.troops },
        },
        {
          name: 'food',
          label: labels.food,
          attacker: undefined,
          defender: { before: defender.food },
        },
      ],
    });
  }

  private offerUnits(invasion: Invasion): void {
    const units = invasion.defendingUnits;

    this.controls.unit.setUnits(units);
    this.controls.unit.select(invasion.defender.unit);
    this.view.showUnitChoice(
      units.length > 0 && invasion.answers.includes('fight'),
    );
  }

  private answer(answer: DefenderAnswer): void {
    const invasion = this.invasion;

    if (invasion && answer === 'retreat' && invasion.refuges.length > 1) {
      this.askForRefuge(invasion);
    } else if (invasion) {
      this.settle(invasion, {
        answer,
        unit: this.controls.unit.value,
        refuge: invasion.refuges[0],
      });
    }
  }

  private askForRefuge(invasion: Invasion): void {
    const { refuges } = invasion;

    this.picking = true;
    this.controls.refuge.setOptions(toProvinceOptions(refuges));
    this.controls.refuge.setValue(String(invasion.chooseRefuge()?.number));
    this.context.events.publish(
      new TargetingStartedEvent(
        refuges.map((refuge) => refuge.number),
        false,
      ),
    );
    this.view.askForRefuge();
  }

  private flee(): void {
    const invasion = this.invasion;

    if (invasion) {
      this.stopPicking();
      this.settle(invasion, {
        answer: 'retreat',
        refuge: findOptionProvince(
          invasion.refuges,
          this.controls.refuge.value,
        ),
      });
    }
  }

  private stepBack(): void {
    if (this.invasion) {
      this.stopPicking();
      this.view.askForAnswer(this.invasion);
    }
  }

  private stopPicking(): void {
    this.picking = false;
    this.context.events.publish(new TargetingEndedEvent());
  }

  private settle(invasion: Invasion, choice: DefenseChoice): void {
    const { world, events } = this.context;

    this.invasion = undefined;
    this.view.hide();
    this.defend.defend(invasion, choice);
    this.executor.execute(this.defend);

    if (!this.defend.suspendsTurn()) {
      events.publish(new TurnEndedEvent(world.turnQueue.turnNumber));
    }

    this.turnHold.release();
  }
}
