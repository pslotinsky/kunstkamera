import { RecruitCommand } from '@/core/commands/province/RecruitCommand';
import type { Province } from '@/core/domain/Province';
import type { World } from '@/core/domain/World';
import { localization } from '@/ui/common/i18n/i18n';
import { LedgerControl } from '@/ui/common/Ledger/LedgerControl';
import type { LedgerRow } from '@/ui/common/Ledger/LedgerView';

import { AmountFieldControl } from '../AmountField/AmountFieldControl';
import { CommandDialogControl } from './CommandDialogControl';
import { RecruitDialogView } from './RecruitDialogView';

export class RecruitDialogControl extends CommandDialogControl<
  RecruitDialogView,
  RecruitCommand,
  { troops: AmountFieldControl; ledger: LedgerControl }
> {
  private readonly world: World;

  public constructor(name: string, world: World) {
    super(
      RecruitDialogView,
      { name },
      {
        troops: new AmountFieldControl({ name: 'troops' }),
        ledger: new LedgerControl({ name: 'outcome' }),
      },
    );
    this.world = world;
  }

  public override open(command: RecruitCommand): void {
    this.controls.troops.reset();
    super.open(command);
    this.update();
  }

  protected override onMount(): void {
    this.controls.troops.onChange(() => this.update());
  }

  protected override setupCommand(command: RecruitCommand): void {
    command.recruit(this.controls.troops.value);
  }

  private update(): void {
    const max = this.command?.maximum ?? 0;

    this.controls.troops.setMax(max);
    this.view.setRange(max);
    this.view.enableConfirm(this.controls.troops.value > 0);
    this.showOutcome();
  }

  private showOutcome(): void {
    const province = this.world.turnQueue.current;
    const recruits = this.controls.troops.value;

    const rows = province ? this.describeOutcome(province, recruits) : [];

    if (recruits > 0) {
      this.controls.ledger.show(rows);
    } else {
      this.controls.ledger.showPending(rows);
    }
  }

  private describeOutcome(
    province: Province,
    recruits: number,
  ): readonly LedgerRow[] {
    const labels = localization.text.commands.ledger;
    const { gold, troops } = province.resources;

    return [
      {
        label: labels.cost,
        icon: 'gold',
        values: [
          { amount: RecruitCommand.costOf(recruits), note: labels.of(gold) },
        ],
      },
      {
        label: labels.troops,
        icon: 'troops',
        values: [{ amount: troops, after: troops + recruits }],
      },
    ];
  }
}
