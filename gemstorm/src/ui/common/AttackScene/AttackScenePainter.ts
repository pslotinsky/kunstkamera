import type {
  Anchor,
  AttackSheet,
  Cell,
  LayerParams,
  ProjectileParams,
  SpanParams,
} from './sprites/AttackSheet';
import { FIELD, type Figure } from './staging/Formation';
import type { Staging } from './staging/Staging';

const RECOIL_MS = 260;
const RECOIL_PUSH = 16;
const FALL_MS = 420;
const SHADOW = 'rgba(0, 0, 0, 0.5)';

interface Placement {
  readonly x: number;
  readonly y: number;
  readonly facing: 1 | -1;
  readonly size: number;
  readonly stretch: number;
}

export class AttackScenePainter {
  public constructor(private readonly context: CanvasRenderingContext2D) {}

  public paint(staging: Staging, timeMs: number): void {
    const frame = staging.frameAt(timeMs);
    const cast = [
      ...staging.targets.map((figure) => ({
        depth: figure.y,
        paint: () => this.paintTarget(staging, figure, timeMs),
      })),
      ...staging.strikers.map((figure) => ({
        depth: figure.y,
        paint: () => this.paintStriker(staging, figure, frame, timeMs),
      })),
      {
        depth: this.spellDepth(staging),
        paint: () => this.paintSpell(staging, frame),
      },
    ].sort((a, b) => a.depth - b.depth);

    this.clear();
    cast.forEach((member) => {
      member.paint();
    });
    this.paintShots(staging, timeMs);
  }

  public clear(): void {
    this.context.clearRect(0, 0, FIELD.width, FIELD.height);
  }

  private spellDepth(staging: Staging): number {
    const isOver = staging.striker.sheet.layers.some((layer) => layer.over);

    return isOver ? FIELD.height : staging.centre.y;
  }

  private paintSpell(staging: Staging, frame: number): void {
    this.paintLayers(staging.striker.sheet, frame, 'target', {
      ...staging.centre,
      facing: 1,
      size: 1,
      stretch: 1,
    });
  }

  private paintStriker(
    staging: Staging,
    figure: Figure,
    frame: number,
    timeMs: number,
  ): void {
    const fallen = this.fallenOf(
      figure,
      staging.strikerLosses,
      timeMs - staging.hitAt,
    );
    const at: Placement = {
      x: figure.x,
      y: figure.y - fallen * RECOIL_PUSH,
      size: figure.size,
      facing: 1,
      stretch: 1,
    };

    this.paintBody(staging.striker.sheet, frame, at, fallen);
    this.paintSpans(staging, frame, at);
  }

  private paintBody(
    sheet: AttackSheet,
    frame: number,
    at: Placement,
    fallen: number,
  ): void {
    this.context.save();
    this.context.globalAlpha = 1 - fallen;
    this.withShadow(() => {
      this.paintLayers(sheet, frame, 'striker', at);
    });
    this.context.restore();
  }

  private paintSpans(staging: Staging, frame: number, at: Placement): void {
    const sheet = staging.striker.sheet;
    const wanted = (staging.centre.x - at.x) / at.size;
    const spans = sheet.layers.flatMap((layer) =>
      layer.span ? [{ layer, span: layer.span }] : [],
    );

    spans.forEach(({ layer, span }) => {
      this.paintLayer(sheet, frame, layer, {
        ...at,
        stretch: this.stretchTo(wanted, span),
      });
    });
  }

  private stretchTo(wanted: number, { pivot, reach }: SpanParams): number {
    return (wanted - pivot) / (reach - pivot);
  }

  private paintTarget(staging: Staging, figure: Figure, timeMs: number): void {
    const since = timeMs - staging.hitAt;
    const isStruck = since >= 0;
    const recoil = isStruck && since < RECOIL_MS ? 1 - since / RECOIL_MS : 0;
    const fallen = this.fallenOf(figure, staging.targetLosses, since);

    this.context.save();
    this.context.globalAlpha = 1 - fallen;
    this.context.filter = recoil > 0 ? `brightness(${1 + recoil})` : 'none';
    this.withShadow(() => {
      this.paintLayers(staging.target.sheet, 0, 'striker', {
        x: figure.x + recoil * RECOIL_PUSH,
        y: figure.y - fallen * RECOIL_PUSH,
        facing: -1,
        size: figure.size,
        stretch: 1,
      });
    });
    this.context.restore();
  }

  private fallenOf(figure: Figure, losses: number, since: number): number {
    const isFalling = since >= 0 && figure.index < losses;

    return isFalling ? Math.min(1, since / FALL_MS) : 0;
  }

  private paintShots(staging: Staging, timeMs: number): void {
    const { image, projectile } = staging.striker.sheet;

    if (projectile) {
      this.paintFlights(staging, image, projectile, timeMs);
    }
  }

  private paintFlights(
    staging: Staging,
    image: HTMLImageElement,
    shot: ProjectileParams,
    timeMs: number,
  ): void {
    const [sourceX, sourceY, width, height] = shot.cell;

    staging.flights
      .map((flight) => ({
        flight,
        progress: (timeMs - shot.startMs) / flight.lastsMs,
      }))
      .filter(({ progress }) => progress >= 0 && progress < 1)
      .forEach(({ flight, progress }) => {
        const x = flight.fromX + (flight.toX - flight.fromX) * progress;

        this.context.drawImage(
          image,
          sourceX,
          sourceY,
          width,
          height,
          x - shot.tip[0] * flight.size,
          flight.fromY - shot.tip[1] * flight.size,
          width * flight.size,
          height * flight.size,
        );
      });
  }

  private paintLayers(
    sheet: AttackSheet,
    frame: number,
    anchor: Anchor,
    at: Placement,
  ): void {
    sheet.layers
      .filter((layer) => layer.anchor === anchor)
      .forEach((layer) => {
        this.paintLayer(sheet, frame, layer, at);
      });
  }

  private paintLayer(
    sheet: AttackSheet,
    frame: number,
    layer: LayerParams,
    at: Placement,
  ): void {
    const cell = sheet.cellsOf(frame)[sheet.layers.indexOf(layer)];

    if (cell) {
      this.paintCell(sheet.imageOf(layer), cell, layer, at);
    }
  }

  private paintCell(
    image: HTMLImageElement,
    cell: Cell,
    layer: LayerParams,
    at: Placement,
  ): void {
    const [sourceX, sourceY, width, height, x, y] = cell;
    const scale = layer.scale ?? 1;
    const pivot = layer.span ? x : 0;
    const passes = [...Array(layer.passes ?? 1).keys()];
    const { context } = this;

    context.save();
    context.globalAlpha *= layer.opacity ?? 1;
    context.translate(at.x, at.y);
    context.scale(at.facing * at.size, at.size);
    context.translate(pivot, 0);
    context.scale(at.stretch, 1);
    context.translate(-pivot, 0);
    passes.forEach(() => {
      context.drawImage(
        image,
        sourceX,
        sourceY,
        width,
        height,
        x,
        y,
        width * scale,
        height * scale,
      );
    });
    context.restore();
  }

  private withShadow(paint: () => void): void {
    this.context.save();
    this.context.shadowColor = SHADOW;
    this.context.shadowBlur = 5;
    this.context.shadowOffsetY = 3;
    paint();
    this.context.restore();
  }
}
