import type { Province } from '@/core/domain/Province';

import { ProvinceCommand, type WorldCommandContext } from '../ProvinceCommand';

export class RecruitCommand extends ProvinceCommand {
  public static readonly GOLD_PER_TROOP = 2;

  public static costOf(troops: number): number {
    return troops * RecruitCommand.GOLD_PER_TROOP;
  }

  private troops = 0;

  public constructor(context: WorldCommandContext) {
    super('Recruit', context);
  }

  public get maximum(): number {
    const province = this.currentProvince;

    return province ? this.getMaximumFor(province) : 0;
  }

  private getMaximumFor(province: Province): number {
    const affordable = Math.floor(
      province.resources.gold / RecruitCommand.GOLD_PER_TROOP,
    );

    return Math.max(0, Math.min(affordable, province.getRoom('troops')));
  }

  public recruit(troops: number): void {
    this.troops = troops;
  }

  public execute(): void {
    const province = this.currentProvince;

    if (province && this.troops > 0 && province.resources.gold >= this.cost) {
      province.addResources({ gold: -this.cost, troops: this.troops });
      this.complete(province, -1);
    }
  }

  private get cost(): number {
    return RecruitCommand.costOf(this.troops);
  }
}
