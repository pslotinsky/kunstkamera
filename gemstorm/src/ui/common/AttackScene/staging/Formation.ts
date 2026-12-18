import type { Combatant } from '../sprites/Combatant';

export const FIELD = { width: 1920, height: 1080 } as const;

const STEP = FIELD.height / 100;
const RANK_INSET = FIELD.width * 0.11;
const RANK_FLOOR = FIELD.height * 0.92;
const FIGURE_BOX = 19 * STEP;
const FILE_STEP = 16 * STEP;
const ROW_STEP = 11.5 * STEP;
export const BLOCK_FIGURES = 12;
const FILE_DEPTH = 4;
const BLOCK_FILES = BLOCK_FIGURES / FILE_DEPTH;

export type Side = 1 | -1;

export interface Spot {
  readonly x: number;
  readonly y: number;
}

export interface Figure {
  readonly index: number;
  readonly file: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

export class Formation {
  public readonly figures: readonly Figure[];

  private readonly post: Spot;

  public constructor(
    combatant: Combatant,
    side: Side,
    size: number,
    count: number = BLOCK_FIGURES,
  ) {
    const lone = this.loneFigure(size);
    const standing = combatant.standsAlone
      ? [lone].slice(0, count)
      : this.formUp(count, size);

    this.figures = standing.map((figure) => this.face(figure, side));
    this.post = this.face(lone, side);
  }

  public get front(): Spot {
    return this.figures[0] ?? this.post;
  }

  public get centre(): Spot {
    const count = this.figures.length;
    const total = this.figures.reduce(
      (sum, figure) => ({ x: sum.x + figure.x, y: sum.y + figure.y }),
      { x: 0, y: 0 },
    );

    return count > 0 ? { x: total.x / count, y: total.y / count } : this.post;
  }

  private face<Placed extends Spot>(figure: Placed, side: Side): Placed {
    return { ...figure, x: side === 1 ? figure.x : FIELD.width - figure.x };
  }

  private loneFigure(size: number): Figure {
    return {
      index: 0,
      file: 0,
      x: RANK_INSET + FIGURE_BOX / 2 + ((BLOCK_FILES - 1) * FILE_STEP) / 2,
      y: RANK_FLOOR - ((FILE_DEPTH - 1) * ROW_STEP) / 2,
      size,
    };
  }

  private formUp(count: number, size: number): readonly Figure[] {
    const files = Math.ceil(count / FILE_DEPTH);

    return [...Array(count).keys()].map((index) => {
      const file = Math.floor(index / FILE_DEPTH);
      const standing = Math.min(FILE_DEPTH, count - file * FILE_DEPTH);
      const row = FILE_DEPTH - standing + (index % FILE_DEPTH);

      return {
        index,
        file,
        x: RANK_INSET + FIGURE_BOX / 2 + (files - 1 - file) * FILE_STEP,
        y: RANK_FLOOR - (FILE_DEPTH - 1 - row) * ROW_STEP,
        size,
      };
    });
  }
}
