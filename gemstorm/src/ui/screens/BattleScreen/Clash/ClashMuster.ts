import type { BattleUnit } from '@/core/domain/BattleUnit';
import type { Clash } from '@/core/domain/Clash';
import { BLOCK_FIGURES } from '@/ui/common/AttackScene/staging/Formation';
import type { Muster } from '@/ui/common/AttackScene/staging/Staging';

export class ClashMuster implements Muster {
  public readonly strikers: number;
  public readonly targets: number;
  public readonly strikerLosses: number;
  public readonly targetLosses: number;

  public constructor(clash: Clash) {
    const { striker, target } = clash;
    const strikersLeft = this.figuresOf(striker, clash.strikerLeft);
    const targetsLeft = this.figuresOf(target, clash.targetLeft);

    this.strikers = this.figuresOf(
      striker,
      clash.strikerLeft + clash.strikerLosses,
    );
    this.targets = this.figuresOf(target, clash.targetLeft + clash.losses);
    this.strikerLosses = this.strikers - strikersLeft;
    this.targetLosses = this.targets - targetsLeft;
  }

  private figuresOf(unit: BattleUnit, strength: number): number {
    const share = (BLOCK_FIGURES * strength) / unit.committedStrength;
    const isActive = strength >= unit.unit.minimumActiveStrength;
    const block = unit.standsAlone
      ? 1
      : Math.min(Math.max(1, Math.round(share)), strength);

    return isActive ? block : 0;
  }
}
