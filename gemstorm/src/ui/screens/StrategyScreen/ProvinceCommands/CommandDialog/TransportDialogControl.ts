import type {
  StockForecast,
  TransportCargo,
  TransportCommand,
  TransportDirection,
  TransportedResource,
} from '@/core/commands/province/TransportCommand';
import type { Province } from '@/core/domain/Province';
import type { World } from '@/core/domain/World';
import { isDefined } from '@/lib/value/isDefined';
import { localization } from '@/ui/common/i18n/i18n';
import { LedgerControl } from '@/ui/common/Ledger/LedgerControl';
import type { LedgerRow } from '@/ui/common/Ledger/LedgerView';

import { AmountFieldControl } from '../AmountField/AmountFieldControl';
import { CommandDialogControl } from './CommandDialogControl';
import { CommandStep } from './CommandStep';
import {
  TransportDialogView,
  type TransportTarget,
} from './TransportDialogView';

interface ProvinceBalance {
  readonly name: string;
  readonly stock: StockForecast;
}

const RESOURCES: readonly TransportedResource[] = ['gold', 'food'];

const DIRECTIONS: readonly TransportDirection[] = ['send', 'receive'];

export class TransportDialogControl extends CommandDialogControl<
  TransportDialogView,
  TransportCommand,
  {
    gold: AmountFieldControl;
    food: AmountFieldControl;
    ledger: LedgerControl;
  }
> {
  private readonly world: World;
  private direction: TransportDirection | undefined = undefined;
  private target: TransportTarget | undefined = undefined;

  public constructor(name: string, world: World) {
    super(
      TransportDialogView,
      { name },
      {
        gold: new AmountFieldControl({ name: 'gold' }),
        food: new AmountFieldControl({ name: 'food' }),
        ledger: new LedgerControl({ name: 'balances' }),
      },
    );
    this.world = world;
  }

  public override get step(): CommandStep | undefined {
    return this.direction && this.target ? undefined : this.askForRoute();
  }

  public override open(command: TransportCommand): void {
    this.direction = undefined;
    this.target = undefined;
    this.controls.gold.reset();
    this.controls.food.reset();
    this.update();
    super.open(command);
  }

  public override pickTarget(province: Province): void {
    const source = this.world.turnQueue.current;

    if (
      source?.family &&
      province.belongsTo(source.family) &&
      !province.isEqual(source)
    ) {
      this.target = {
        number: province.number,
        name: province.name,
        gold: province.resources.gold,
        food: province.resources.food,
      };
      this.aimCommand();
      this.update();
    }
  }

  protected override onMount(): void {
    for (const resource of RESOURCES) {
      this.controls[resource].onChange(() => this.update());
    }
  }

  protected override selectChoice(value: string): void {
    this.direction = value as TransportDirection;
    this.aimCommand();
    this.update();
  }

  protected override setupCommand(command: TransportCommand): void {
    if (this.target) {
      command.direction = this.direction ?? 'send';
      command.destination = this.target.number;
      command.gold = this.controls.gold.value;
      command.food = this.controls.food.value;
    }
  }

  private askForRoute(): CommandStep {
    const text = localization.text.commands.transport;
    const choices = DIRECTIONS.map((value) => ({
      value,
      label: text.directions[value],
    }));

    return new CommandStep(
      this.direction ? text.questions[this.direction] : text.sendOrReceive,
      choices,
      this.direction,
    );
  }

  private aimCommand(): void {
    if (isDefined(this.command)) {
      this.command.direction = this.direction ?? 'send';
      this.command.destination = this.target?.number;
    }
  }

  private update(): void {
    this.view.showTarget(this.direction, this.target);

    for (const resource of RESOURCES) {
      const max = this.getMax(resource);

      this.controls[resource].setMax(max);
      this.view.setRange(resource, max);
    }

    this.view.enableConfirm(this.target !== undefined && this.hasCargo);
    this.showBalances(this.describeBalances());
  }

  private showBalances(balances: readonly ProvinceBalance[]): void {
    const labels = localization.text.commands.ledger;
    const rows: readonly LedgerRow[] = RESOURCES.map((resource) => ({
      label: labels[resource],
      icon: resource,
      values: balances.map(({ stock }) => ({
        amount: stock[resource].before,
        after: stock[resource].after,
      })),
    }));

    const headings = balances.map((balance) => localization.name(balance.name));

    if (this.hasCargo) {
      this.controls.ledger.show(rows, headings);
    } else {
      this.controls.ledger.showPending(rows, headings);
    }
  }

  private describeBalances(): readonly ProvinceBalance[] {
    const here = this.world.turnQueue.current;
    const { target } = this;
    const forecast = this.command?.foresee(this.cargo);

    return here && target && forecast
      ? [
          { name: here.name, stock: forecast.current },
          { name: target.name, stock: forecast.other },
        ]
      : [];
  }

  private get cargo(): TransportCargo {
    return {
      gold: this.controls.gold.value,
      food: this.controls.food.value,
    };
  }

  private get hasCargo(): boolean {
    return this.cargo.gold + this.cargo.food > 0;
  }

  private getMax(resource: TransportedResource): number {
    return this.command?.getMaximum(resource) ?? 0;
  }
}
