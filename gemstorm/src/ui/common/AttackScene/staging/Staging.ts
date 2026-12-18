import type { Cue } from '../sprites/AttackSheet';
import type { Combatant } from '../sprites/Combatant';
import { type Figure, Formation, type Spot } from './Formation';

const REST_MS = 600;
const AIM_DEPTH = 0.5;

export interface Sizes {
  readonly ranked: number;
  readonly lone: number;
}

export interface Muster {
  readonly strikers: number;
  readonly targets: number;
  readonly strikerLosses: number;
  readonly targetLosses: number;
}

export interface Flight {
  readonly fromX: number;
  readonly fromY: number;
  readonly size: number;
  readonly toX: number;
  readonly lastsMs: number;
}

export class Staging {
  public readonly strikers: readonly Figure[];
  public readonly targets: readonly Figure[];
  public readonly centre: Spot;
  public readonly flights: readonly Flight[];
  public readonly distance: number;
  public readonly hitAt: number;
  public readonly length: number;
  public readonly strikerLosses: number;
  public readonly targetLosses: number;

  public constructor(
    public readonly striker: Combatant,
    public readonly target: Combatant,
    muster: Muster,
    sizes: Sizes,
  ) {
    const strikers = new Formation(
      striker,
      1,
      this.sizeOf(striker, sizes),
      muster.strikers,
    );
    const targets = new Formation(
      target,
      -1,
      this.sizeOf(target, sizes),
      muster.targets,
    );
    const sheet = striker.sheet;

    this.strikers = strikers.figures;
    this.targets = targets.figures;
    this.centre = targets.centre;
    this.distance = targets.front.x - strikers.front.x;
    this.flights = sheet.projectile
      ? this.strikers.map((figure) => this.flightOf(figure, targets.front))
      : [];
    this.hitAt = this.landingMs;
    this.length = Math.max(sheet.durationMs, this.hitAt + REST_MS);
    this.strikerLosses = Math.min(muster.strikerLosses, this.strikers.length);
    this.targetLosses = Math.min(muster.targetLosses, this.targets.length);
  }

  public get cues(): readonly Cue[] {
    const named = this.striker.sheet.cues.filter((cue) => cue.name !== 'hit');

    return [...named, { name: 'hit', timeMs: this.hitAt }];
  }

  public frameAt(timeMs: number): number {
    return this.striker.sheet.frameAt(timeMs);
  }

  private get landingMs(): number {
    const { projectile, hitMs, durationMs } = this.striker.sheet;
    const flown = this.flights[0]?.lastsMs ?? 0;

    return projectile ? projectile.startMs + flown : (hitMs ?? durationMs);
  }

  private flightOf(figure: Figure, front: Spot): Flight {
    const shot = this.striker.sheet.projectile!;
    const aim = this.aimFor(figure) ?? { ...front, size: figure.size };
    const fromX = figure.x + shot.from[0] * figure.size;
    const toX = aim.x - this.target.sheet.front * aim.size * AIM_DEPTH;

    return {
      fromX,
      fromY: figure.y + shot.from[1] * figure.size,
      size: figure.size,
      toX,
      lastsMs: Math.max(1, (toX - fromX) / shot.speed),
    };
  }

  private sizeOf(combatant: Combatant, sizes: Sizes): number {
    return combatant.standsAlone ? sizes.lone : sizes.ranked;
  }

  private aimFor(figure: Figure): Figure | undefined {
    const lastFile = Math.max(...this.targets.map((target) => target.file));
    const file = Math.max(0, lastFile - figure.file);
    const ranked = [...this.targets].sort(
      (a, b) =>
        Math.abs(a.file - file) - Math.abs(b.file - file) ||
        Math.abs(a.y - figure.y) - Math.abs(b.y - figure.y),
    );

    return ranked[0];
  }
}
