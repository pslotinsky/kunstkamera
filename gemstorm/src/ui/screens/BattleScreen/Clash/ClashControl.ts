import type { Phase } from '@/core/domain/BattleClock';
import type { Clash } from '@/core/domain/Clash';
import type { Landscape } from '@/core/domain/Province';
import { Control } from '@/lib/Control';
import { AttackSceneControl } from '@/ui/common/AttackScene/AttackSceneControl';
import { Combatant } from '@/ui/common/AttackScene/sprites/Combatant';
import { Staging } from '@/ui/common/AttackScene/staging/Staging';
import type { SoundBoard, StrikeSound } from '@/ui/common/sound/SoundBoard';

import { ClashMuster } from './ClashMuster';
import { ClashSkippedEvent } from './ClashSkippedEvent';
import { type ClashContext, ClashView } from './ClashView';

const ENTER_MS = 800;
const PLAIN_HIT_MS = 900;
const SWING_LEAD_MS = 540;
const LAND_MS = 1600;
const SIZES = { ranked: 1.25, lone: 1.5 } as const;
const STILL = '(prefers-reduced-motion: reduce)';

interface Beats {
  readonly sound: StrikeSound;
  readonly swingAt: number;
  readonly hitAt: number;
  readonly endAt: number;
}

export class ClashControl extends Control<
  ClashView,
  { scene: AttackSceneControl }
> {
  private onDone?: (() => void) | undefined;
  private clash?: Clash | undefined;
  private beats: readonly ReturnType<typeof setTimeout>[] = [];
  private frameRequest?: number | undefined;
  private landscape: Landscape = 'woods';
  private phase: Phase = 'noon';

  public constructor(context: ClashContext) {
    super(ClashView, context, { scene: new AttackSceneControl() });
  }

  public showPhase(phase: Phase): void {
    this.phase = phase;
    this.controls.scene.showGround(this.landscape, phase);
  }

  public showLandscape(landscape: Landscape): void {
    this.landscape = landscape;
    this.controls.scene.showGround(landscape, this.phase);
  }

  public play(clash: Clash, onDone: () => void): void {
    this.stop();

    if (this.prefersStill) {
      onDone();
    } else {
      this.clash = clash;
      this.onDone = onDone;
      this.context.sprites.whenReady(
        [clash.striker.unit, clash.target.unit],
        () => this.begin(clash),
      );
    }
  }

  public stop(): void {
    this.cancelBeats();
    this.cancelFrames();
    this.clash = undefined;
    this.onDone = undefined;
    this.view.hide();
  }

  protected override onMount(): void {
    this.subscribe(ClashSkippedEvent, () => this.finish());
  }

  protected override onUnmount(): void {
    this.stop();
  }

  private get prefersStill(): boolean {
    return window.matchMedia?.(STILL).matches ?? false;
  }

  private get sounds(): SoundBoard {
    return this.context.sounds;
  }

  private begin(clash: Clash): void {
    if (this.clash === clash) {
      const staging = this.stage(clash);

      this.view.show(clash);
      this.schedule(clash, staging ? this.beatsOf(staging) : this.plainBeats);
      this.animate(staging);
    }
  }

  private schedule(clash: Clash, beats: Beats): void {
    this.beats = [
      setTimeout(() => this.sounds.playStrike(beats.sound), beats.swingAt),
      setTimeout(() => this.land(clash), beats.hitAt),
      setTimeout(() => this.finish(), beats.endAt),
    ];
  }

  private stage(clash: Clash): Staging | undefined {
    const { sprites } = this.context;
    const strikerSheet = sprites.sheetOf(clash.striker.unit);
    const targetSheet = sprites.sheetOf(clash.target.unit);

    return strikerSheet && targetSheet
      ? new Staging(
          new Combatant(clash.striker.unit, strikerSheet),
          new Combatant(clash.target.unit, targetSheet),
          new ClashMuster(clash),
          SIZES,
        )
      : undefined;
  }

  private beatsOf(staging: Staging): Beats {
    const release = staging.cues.find((cue) => cue.name !== 'hit');
    const swing = release?.timeMs ?? staging.hitAt - SWING_LEAD_MS;

    return {
      sound: staging.striker.sheet.strikeSound,
      swingAt: ENTER_MS + Math.max(0, swing),
      hitAt: ENTER_MS + staging.hitAt,
      endAt: ENTER_MS + Math.max(staging.length, staging.hitAt + LAND_MS),
    };
  }

  private get plainBeats(): Beats {
    return {
      sound: 'melee',
      swingAt: ENTER_MS + PLAIN_HIT_MS - SWING_LEAD_MS,
      hitAt: ENTER_MS + PLAIN_HIT_MS,
      endAt: ENTER_MS + PLAIN_HIT_MS + LAND_MS,
    };
  }

  private animate(staging: Staging | undefined): void {
    this.controls.scene.clear();

    if (staging) {
      this.paintFrom(staging, performance.now());
    }
  }

  private paintFrom(staging: Staging, startedAt: number): void {
    const paint = (now: number): void => {
      this.controls.scene.paint(staging, now - startedAt - ENTER_MS);
      this.frameRequest = requestAnimationFrame(paint);
    };

    paint(startedAt);
  }

  private cancelBeats(): void {
    this.beats.forEach((beat) => {
      clearTimeout(beat);
    });
    this.beats = [];
  }

  private cancelFrames(): void {
    if (this.frameRequest !== undefined) {
      cancelAnimationFrame(this.frameRequest);
      this.frameRequest = undefined;
    }
  }

  private land(clash: Clash): void {
    this.view.land(clash);
    this.sounds.playBlow();
  }

  private finish(): void {
    const onDone = this.onDone;

    this.stop();
    onDone?.();
  }
}
