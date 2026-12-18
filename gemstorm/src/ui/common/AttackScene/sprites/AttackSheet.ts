import type { StrikeSound } from '@/ui/common/sound/SoundBoard';

export type Anchor = 'striker' | 'target' | 'span';
export type Cell = readonly [
  sourceX: number,
  sourceY: number,
  width: number,
  height: number,
  x: number,
  y: number,
];
export type Point = readonly [x: number, y: number];

export interface SpanParams {
  readonly pivot: number;
  readonly reach: number;
}

export interface LayerParams {
  readonly anchor: Anchor;
  readonly atlas?: string;
  readonly scale?: number;
  readonly opacity?: number;
  readonly passes?: number;
  readonly over?: boolean;
  readonly span?: SpanParams;
}

export interface FrameParams {
  readonly ms: number;
  readonly cells: readonly (Cell | null)[];
}

export interface Cue {
  readonly name: string;
  readonly timeMs: number;
}

export interface ProjectileParams {
  readonly tip: Point;
  readonly startMs: number;
  readonly speed: number;
  readonly from: Point;
  readonly cell: readonly [number, number, number, number];
}

export interface AttackSheetParams {
  readonly unit: string;
  readonly atlas: string;
  readonly durationMs: number;
  readonly events: readonly Cue[];
  readonly front: number;
  readonly layers: readonly LayerParams[];
  readonly frames: readonly FrameParams[];
  readonly projectile?: ProjectileParams;
}

export class AttackSheet {
  public readonly unit: string;
  public readonly durationMs: number;
  public readonly cues: readonly Cue[];
  public readonly front: number;
  public readonly layers: readonly LayerParams[];
  public readonly frames: readonly FrameParams[];
  public readonly projectile: ProjectileParams | undefined;

  private readonly starts: readonly number[];

  public constructor(
    params: AttackSheetParams,
    public readonly image: HTMLImageElement,
    private readonly effects: HTMLImageElement | undefined,
  ) {
    this.unit = params.unit;
    this.durationMs = params.durationMs;
    this.cues = params.events;
    this.front = params.front;
    this.layers = params.layers;
    this.frames = params.frames;
    this.projectile = params.projectile;
    this.starts = params.frames.map((_, index) =>
      params.frames
        .slice(0, index)
        .reduce((total, frame) => total + frame.ms, 0),
    );
  }

  public get hitMs(): number | undefined {
    return this.cues.find((cue) => cue.name === 'hit')?.timeMs;
  }

  public get strikeSound(): StrikeSound {
    const closeSound: StrikeSound = this.isCasting ? 'magic' : 'melee';

    return this.isShooting ? 'ranged' : closeSound;
  }

  public frameAt(timeMs: number): number {
    const isPlaying = timeMs >= 0 && timeMs < this.durationMs;
    const index = this.starts.filter((start) => start <= timeMs).length - 1;

    return isPlaying ? Math.max(0, index) : 0;
  }

  public startOf(frame: number): number {
    const last = this.frames.length - 1;

    return this.starts[Math.min(last, Math.max(0, frame))] ?? 0;
  }

  public imageOf(layer: LayerParams): HTMLImageElement {
    return (layer.atlas ? this.effects : undefined) ?? this.image;
  }

  public cellsOf(frame: number): readonly (Cell | null)[] {
    return this.frames[frame]?.cells ?? [];
  }

  private get isShooting(): boolean {
    return (
      this.projectile !== undefined ||
      this.cues.some((cue) => cue.name === 'fire')
    );
  }

  private get isCasting(): boolean {
    return this.layers.some((layer) => layer.anchor !== 'striker');
  }
}
