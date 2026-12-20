import {
  DevelopCommand,
  type DevelopTarget,
} from '@/core/commands/province/DevelopCommand';
import { isDefined } from '@/lib/value/isDefined';
import { localization } from '@/ui/common/i18n/i18n';

import { CommandDialogControl } from './CommandDialogControl';
import { CommandStep } from './CommandStep';
import { DevelopDialogView } from './DevelopDialogView';

const TARGETS: readonly DevelopTarget[] = ['cultivation', 'protection'];

export class DevelopDialogControl extends CommandDialogControl<
  DevelopDialogView,
  DevelopCommand
> {
  private target: DevelopTarget | undefined = undefined;

  public constructor(name: string) {
    super(DevelopDialogView, { name });
  }

  public override get step(): CommandStep {
    const { develop, stats } = localization.text.commands;
    const prompt = develop.prompt(DevelopCommand.COST);
    const availableTargets = TARGETS.filter((value) =>
      this.command?.canDevelop(value),
    ).map((value) => ({ value, label: stats[value] }));

    return new CommandStep(prompt, availableTargets, this.target);
  }

  public override open(command: DevelopCommand): void {
    this.target = undefined;
    super.open(command);
  }

  protected override selectChoice(value: string): void {
    const target = TARGETS.find((choice) => choice === value);

    if (isDefined(target) && this.command?.canDevelop(target)) {
      this.target = target;
      this.submit();
    }
  }

  protected override setupCommand(command: DevelopCommand): void {
    if (this.target) {
      command.target = this.target;
    }
  }
}
