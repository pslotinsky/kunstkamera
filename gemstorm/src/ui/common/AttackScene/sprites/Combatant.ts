import type { Unit } from '@/core/domain/Unit';

import type { AttackSheet } from './AttackSheet';

export class Combatant {
  public constructor(
    public readonly unit: Unit,
    public readonly sheet: AttackSheet,
  ) {}

  public get id(): string {
    return this.sheet.unit;
  }

  public get name(): string {
    return this.unit.name;
  }

  public get standsAlone(): boolean {
    return this.unit.standsAlone;
  }
}
