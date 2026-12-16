import type { HireMonsterCommand } from '@/core/commands/province/HireMonsterCommand';
import type { HiredUnit } from '@/core/domain/HiredUnit';
import { ProvinceFifthUnits } from '@/core/domain/ProvinceFifthUnits';

import { CommandDialogControl } from './CommandDialogControl';
import {
  HireMonsterDialogView,
  type HireRoster,
  type UnitFocus,
} from './HireMonsterDialogView';
import { UnitFocusedEvent } from './UnitFocusedEvent';

export class HireMonsterDialogControl extends CommandDialogControl<
  HireMonsterDialogView,
  HireMonsterCommand
> {
  private focused: string | undefined = undefined;

  public constructor(name: string) {
    super(HireMonsterDialogView, { name });
  }

  public override open(command: HireMonsterCommand): void {
    super.open(command);
    this.focus(
      command.hireableUnits[0]?.name ?? command.stationedUnits[0]?.name,
    );
  }

  protected override onMount(): void {
    this.subscribe(UnitFocusedEvent, (event) => this.focus(event.name));
  }

  protected override setupCommand(command: HireMonsterCommand): void {
    const focus = this.describeFocus();

    if (focus?.mode === 'dismiss') {
      command.dismiss(focus.unit.name);
    } else if (focus) {
      command.hire(focus.unit.name);
    }
  }

  private focus(name: string | undefined): void {
    const roster = this.describeRoster();

    this.focused = name;

    if (roster) {
      this.view.showRoster(roster, name);
    }

    this.view.showFocus(this.describeFocus());
  }

  private describeRoster(): HireRoster | undefined {
    const { command } = this;

    return command
      ? {
          offers: command.hireableUnits.map((unit) => ({
            unit,
            isAffordable: command.canAfford(unit),
          })),
          stationed: command.stationedUnits,
          stationedCount: command.stationedCount,
          limit: ProvinceFifthUnits.STATION_LIMIT,
          isFull: command.isGarrisonFull,
        }
      : undefined;
  }

  private describeFocus(): UnitFocus | undefined {
    const { command } = this;
    const stationed = this.findFocused(command?.stationedUnits ?? []);
    const offered = this.findFocused(command?.hireableUnits ?? []);
    const hire: UnitFocus | undefined =
      command && offered
        ? { unit: offered, mode: 'hire', canAct: command.canAfford(offered) }
        : undefined;

    return stationed
      ? { unit: stationed, mode: 'dismiss', canAct: true }
      : hire;
  }

  private findFocused(units: readonly HiredUnit[]): HiredUnit | undefined {
    return units.find((unit) => unit.name === this.focused);
  }
}
