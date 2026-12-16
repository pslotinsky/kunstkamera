import { ARTIFACTS } from '@/config/artifacts';
import { Artifact } from '@/core/domain/Artifact';
import type { Family } from '@/core/domain/Family';
import type { General } from '@/core/domain/General';
import { HiredUnit } from '@/core/domain/HiredUnit';
import type { Province } from '@/core/domain/Province';
import type { World } from '@/core/domain/World';
import type { EventBus } from '@/lib/EventBus';

export class Scene {
  public constructor(
    public readonly world: World,
    private readonly events: EventBus,
  ) {}

  public province(name: string): Province {
    const province = this.world.map.provinces.find(
      (candidate) => candidate.name === name,
    );

    if (!province) {
      throw new Error(`Unknown province: ${name}`);
    }

    return province;
  }

  public general(name: string): General {
    return this.world.generals.getOrFail(name);
  }

  public family(name: string): Family {
    return this.world.families.getOrFail(name);
  }

  public houseOf(general: General): Family {
    const house = this.world.findFamilyOf(general);

    if (!house) {
      throw new Error(`${general.name} belongs to no house`);
    }

    return house;
  }

  public artifact(name: string): Artifact {
    const params = ARTIFACTS.find((artifact) => artifact.name === name);

    if (!params) {
      throw new Error(`Unknown artifact: ${name}`);
    }

    return new Artifact(params);
  }

  public enlist(family: Family, ...names: readonly string[]): void {
    names
      .map((name) => this.general(name))
      .forEach((general) => {
        family.enlist(general);
      });
  }

  public hire(province: Province, ...names: readonly string[]): void {
    names
      .map((name) => this.findUnit(name))
      .forEach((unit) => {
        province.fifthUnits.addUnit(unit);
      });
  }

  public publish(event: object): void {
    this.events.publish(event);
  }

  private findUnit(name: string): HiredUnit {
    const unit = HiredUnit.ofName(name);

    if (!unit) {
      throw new Error(`Unknown fifth unit: ${name}`);
    }

    return unit;
  }
}
