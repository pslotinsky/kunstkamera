import { Control } from '@/lib/Control';
import { isDefined } from '@/lib/value/isDefined';

import type { PrologueAct } from '../Prologue/story';
import { MouseLeaveEvent } from './events/MouseLeaveEvent';
import { MouseMoveEvent } from './events/MouseMoveEvent';
import { BOLT_AT_MS, BURST_AT_MS, DISTANT_FLASHES_MS } from './GemScattering';
import { type SceneContext, SceneView } from './SceneView';

const STILL = '(prefers-reduced-motion: reduce)';
const MAX_FRAME_MS = 64;
const FIRST_FRAME_MS = 16;
const EASING_MS = 160;
const SETTLED = 0.001;
const STORM_WIND_SECONDS = 9;
const RUMBLE_DELAY_MS = 350;

export class SceneControl extends Control<SceneView> {
  private reducedMotion?: MediaQueryList;
  private frame?: number | undefined;
  private lastTime = 0;
  private targetX = 0;
  private targetY = 0;
  private currentX = 0;
  private currentY = 0;
  private paused = false;
  private prologue?: PrologueAct | undefined;
  private cues: ReturnType<typeof setTimeout>[] = [];

  public constructor(context: SceneContext) {
    super(SceneView, context);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.refresh();
  }

  public showPrologue(act?: PrologueAct, isCut = false): void {
    const reducedMotion = this.reducedMotion?.matches ?? false;

    this.prologue = act;
    this.refresh();
    this.view.showPrologue(act, reducedMotion || isCut, isCut);
    this.cancelCues();

    if (act === 'storm' && !reducedMotion) {
      this.soundStorm();
    }
  }

  protected override onMount(): void {
    const options = { signal: this.signal };

    this.reducedMotion = window.matchMedia(STILL);
    this.reducedMotion.addEventListener(
      'change',
      () => this.updateMotion(),
      options,
    );
    document.addEventListener(
      'visibilitychange',
      () => this.refresh(),
      options,
    );
    this.subscribe(MouseMoveEvent, (event) =>
      this.pointAt(event.horizontal, event.vertical),
    );
    this.subscribe(MouseLeaveEvent, () => this.pointAt(0, 0));
    this.refresh();
  }

  protected override onUnmount(): void {
    this.cancelFrame();
    this.cancelCues();
  }

  private soundStorm(): void {
    const { sounds } = this.context;

    sounds.playStormWind(STORM_WIND_SECONDS);
    this.cues = [
      ...DISTANT_FLASHES_MS.map((flash) =>
        setTimeout(() => sounds.playDistantThunder(), flash + RUMBLE_DELAY_MS),
      ),
      setTimeout(() => sounds.playThunder(), BOLT_AT_MS),
      setTimeout(() => sounds.playScatter(), BURST_AT_MS),
    ];
  }

  private cancelCues(): void {
    for (const cue of this.cues) {
      clearTimeout(cue);
    }

    this.cues = [];
  }

  private get isStill(): boolean {
    return (
      (this.reducedMotion?.matches ?? false) || this.paused || document.hidden
    );
  }

  private get followsPointer(): boolean {
    return !this.isStill && !isDefined(this.prologue);
  }

  private updateMotion(): void {
    this.refresh();

    if (this.reducedMotion?.matches && this.prologue === 'storm') {
      this.view.showPrologue(this.prologue, true);
    }
  }

  private pointAt(horizontal: number, vertical: number): void {
    if (this.followsPointer) {
      this.targetX = horizontal;
      this.targetY = vertical;
      this.schedule();
    }
  }

  private refresh(): void {
    this.view.setPaused(this.isStill);

    if (!this.followsPointer) {
      this.cancelFrame();
      this.currentX = 0;
      this.currentY = 0;
      this.draw();
    } else {
      this.schedule();
    }
  }

  private schedule(): void {
    if (this.frame === undefined) {
      this.frame = requestAnimationFrame((time) => this.animate(time));
    }
  }

  private animate(time: number): void {
    const elapsed = this.lastTime
      ? Math.min(time - this.lastTime, MAX_FRAME_MS)
      : FIRST_FRAME_MS;
    const smoothing = 1 - Math.exp(-elapsed / EASING_MS);

    this.frame = undefined;
    this.lastTime = time;
    this.currentX += (this.targetX - this.currentX) * smoothing;
    this.currentY += (this.targetY - this.currentY) * smoothing;
    this.draw();

    if (this.isSettled) {
      this.lastTime = 0;
    } else {
      this.schedule();
    }
  }

  private get isSettled(): boolean {
    const distance =
      Math.abs(this.targetX - this.currentX) +
      Math.abs(this.targetY - this.currentY);

    return distance <= SETTLED;
  }

  private draw(): void {
    this.view.showParallax(this.currentX, this.currentY);
  }

  private cancelFrame(): void {
    if (this.frame !== undefined) {
      cancelAnimationFrame(this.frame);
      this.frame = undefined;
    }

    this.lastTime = 0;
  }
}
