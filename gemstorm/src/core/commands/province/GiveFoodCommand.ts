import { DEVELOPMENT_MAXES } from '@/core/domain/Development';
import type { General } from '@/core/domain/General';
import type { Province } from '@/core/domain/Province';
import { isDefined } from '@/lib/value/isDefined';

import { ProvinceCommand, type WorldCommandContext } from '../ProvinceCommand';

const CHARISMA_DIVISOR = 300;
const REMOTE_CHARISMA_DIVISOR = 2;
const CHARISMA_TRAINING_GAIN = 1;

export class GiveFoodCommand extends ProvinceCommand {
  public static readonly AMOUNTS: readonly number[] = [20, 50, 80, 100];

  public static readonly TRAINING_CHANCE_PERCENT = 90;

  public food = 0;

  public constructor(context: WorldCommandContext) {
    super('Give Food', context);
  }

  public get foodStock(): number {
    return this.currentProvince?.resources.food ?? 0;
  }

  public get trainsCharisma(): boolean {
    return (
      this.currentProvince?.development.loyalty === DEVELOPMENT_MAXES.loyalty
    );
  }

  public get loyalty(): number {
    return this.currentProvince?.development.loyalty ?? 0;
  }

  public get trainee(): General | undefined {
    const province = this.currentProvince;

    return province?.governor ?? province?.family?.ruler;
  }

  public get trainedCharisma(): number {
    const charisma = { charisma: CHARISMA_TRAINING_GAIN };

    return this.trainee?.foreseeStats(charisma).charisma ?? 0;
  }

  public getLoyaltyAfter(food: number): number {
    const province = this.currentProvince;
    const gain = isDefined(province)
      ? this.measureLoyaltyGain(province, food)
      : 0;

    return Math.min(DEVELOPMENT_MAXES.loyalty, this.loyalty + gain);
  }

  public canGive(food: number): boolean {
    return GiveFoodCommand.AMOUNTS.includes(food) && food <= this.foodStock;
  }

  public execute(): void {
    const province = this.currentProvince;

    if (isDefined(province) && this.canGive(this.food)) {
      province.reduceResources({ food: this.food });

      if (this.trainsCharisma) {
        this.trainGovernor();
      } else {
        this.raiseLoyalty(province);
      }

      this.complete(province, 1);
    }
  }

  private trainGovernor(): void {
    const governor = this.trainee;
    const chance = GiveFoodCommand.TRAINING_CHANCE_PERCENT / 100;

    if (isDefined(governor) && Math.random() < chance) {
      governor.changeStats({ charisma: CHARISMA_TRAINING_GAIN });
    }
  }

  private raiseLoyalty(province: Province): void {
    province.addDevelopment({
      loyalty: this.measureLoyaltyGain(province, this.food),
    });
  }

  private measureLoyaltyGain(province: Province, food: number): number {
    return Math.floor(
      (this.measureCharisma(province) * food) / CHARISMA_DIVISOR,
    );
  }

  private measureCharisma(province: Province): number {
    const rulerCharisma = province.family?.ruler.stats.charisma ?? 0;

    return isDefined(province.governor)
      ? province.effectiveStats.charisma
      : Math.floor(rulerCharisma / REMOTE_CHARISMA_DIVISOR);
  }
}
