import { GiveFoodCommand } from '@/core/commands/province/GiveFoodCommand';
import { localization } from '@/ui/common/i18n/i18n';
import { LedgerControl } from '@/ui/common/Ledger/LedgerControl';
import type { LedgerRow } from '@/ui/common/Ledger/LedgerView';

import { CommandDialogControl } from './CommandDialogControl';
import { FoodAmountChosenEvent } from './FoodAmountChosenEvent';
import { GiveFoodDialogView } from './GiveFoodDialogView';

export class GiveFoodDialogControl extends CommandDialogControl<
  GiveFoodDialogView,
  GiveFoodCommand,
  { ledger: LedgerControl }
> {
  private amount: number | undefined;

  public constructor(name: string) {
    super(
      GiveFoodDialogView,
      { name },
      { ledger: new LedgerControl({ name: 'outcome' }) },
    );
  }

  public override open(command: GiveFoodCommand): void {
    this.amount = undefined;
    this.view.showAmounts(command.foodStock);
    this.controls.ledger.showPending(this.describeOutcome(command, 0));
    super.open(command);
  }

  protected override onMount(): void {
    this.subscribe(FoodAmountChosenEvent, (event) =>
      this.chooseAmount(event.amount),
    );
  }

  protected override setupCommand(command: GiveFoodCommand): void {
    command.food = this.amount ?? 0;
  }

  private chooseAmount(amount: number): void {
    const { command } = this;

    if (command?.canGive(amount)) {
      this.amount = amount;
      this.view.select(amount);
      this.controls.ledger.show(this.describeOutcome(command, amount));
    }
  }

  private describeOutcome(
    command: GiveFoodCommand,
    amount: number,
  ): readonly LedgerRow[] {
    const labels = localization.text.commands.ledger;
    const { foodStock, loyalty } = command;
    const food: LedgerRow = {
      label: labels.food,
      icon: 'food',
      values: [{ amount: foodStock, after: foodStock - amount }],
    };
    const gratitude: LedgerRow = {
      label: labels.loyalty,
      values: [{ amount: loyalty, after: command.getLoyaltyAfter(amount) }],
    };
    const training = this.describeTraining(command);

    return training ? [food, ...training] : [food, gratitude];
  }

  private describeTraining(
    command: GiveFoodCommand,
  ): readonly LedgerRow[] | undefined {
    const labels = localization.text.commands.ledger;
    const { trainee } = command;

    return command.trainsCharisma && trainee
      ? [
          {
            label: labels.loyalty,
            values: [{ amount: command.loyalty, note: labels.full }],
          },
          {
            label: labels.charisma(localization.name(trainee.name)),
            values: [
              {
                amount: trainee.stats.charisma,
                after: command.trainedCharisma,
                note: labels.chance(GiveFoodCommand.TRAINING_CHANCE_PERCENT),
              },
            ],
          },
        ]
      : undefined;
  }
}
