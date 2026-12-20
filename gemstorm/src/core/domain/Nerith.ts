import { FifthUnit } from './FifthUnit';

export class Nerith extends FifthUnit {
  public constructor() {
    super({
      name: 'Nerith',
      attack: 30,
      defense: 29,
      strength: 160,
      move: 2,
      range: 'short',
    });
  }

  public override get isSpentAfterBattle(): boolean {
    return true;
  }
}
