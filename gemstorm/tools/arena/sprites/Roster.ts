import { HIRED_UNITS } from '@/config/fifth-units';
import { GEMS } from '@/config/gems';
import { Gem } from '@/core/domain/Gem';
import { HiredUnit } from '@/core/domain/HiredUnit';
import { Nerith } from '@/core/domain/Nerith';
import { StandardUnit } from '@/core/domain/StandardUnit';
import type { Unit } from '@/core/domain/Unit';
import type { AttackSprites } from '@/ui/common/AttackScene/sprites/AttackSprites';
import { Combatant } from '@/ui/common/AttackScene/sprites/Combatant';

export class Roster {
  public readonly units: readonly Unit[] = [
    ...StandardUnit.createAll(),
    ...HIRED_UNITS.map((definition) => new HiredUnit(definition)),
    ...GEMS.map((definition) => new Gem(definition).guardian),
    new Nerith(),
  ];

  public async muster(sprites: AttackSprites): Promise<readonly Combatant[]> {
    await new Promise<void>((resolve) => {
      sprites.whenReady(this.units, resolve);
    });

    return this.units.flatMap((unit) => {
      const sheet = sprites.sheetOf(unit);

      return sheet ? [new Combatant(unit, sheet)] : [];
    });
  }
}
