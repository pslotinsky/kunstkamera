import { Control } from '@/lib/Control';
import { AttackSceneControl } from '@/ui/common/AttackScene/AttackSceneControl';
import type { Combatant } from '@/ui/common/AttackScene/sprites/Combatant';
import { BLOCK_FIGURES } from '@/ui/common/AttackScene/staging/Formation';
import { type Muster, Staging } from '@/ui/common/AttackScene/staging/Staging';

import type { ArenaSettings } from './ArenaSettings';
import { ArenaView, type Fact } from './ArenaView';
import { FrameSteppedEvent } from './events/FrameSteppedEvent';
import { PlaybackToggledEvent } from './events/PlaybackToggledEvent';
import { SettingsChangedEvent } from './events/SettingsChangedEvent';
import { StrikerChosenEvent } from './events/StrikerChosenEvent';
import { TimeSoughtEvent } from './events/TimeSoughtEvent';

const DEFAULT_TARGET = 'knights';
const TYPING_TAGS = ['INPUT', 'SELECT'];

export interface ArenaOptions {
  readonly combatants: readonly Combatant[];
}

export class ArenaControl extends Control<
  ArenaView,
  { scene: AttackSceneControl }
> {
  private settings: ArenaSettings;
  private striker: Combatant;
  private staging: Staging;
  private timeMs = 0;
  private isPlaying = true;
  private lastTick?: number | undefined;
  private frameRequest?: number | undefined;

  public constructor({ combatants }: ArenaOptions) {
    const settings: ArenaSettings = {
      target: DEFAULT_TARGET,
      landscape: 'woods',
      phase: 'noon',
      unitSize: 1.25,
      loneSize: 1.5,
      losses: 3,
      speed: 1,
      playsAllInTurn: false,
    };

    super(
      ArenaView,
      { combatants, settings },
      { scene: new AttackSceneControl() },
    );
    this.settings = settings;
    this.striker = combatants[0]!;
    this.staging = this.stage();
  }

  protected override onMount(): void {
    this.subscribe(StrikerChosenEvent, (event) => this.choose(event.id));
    this.subscribe(SettingsChangedEvent, (event) => this.apply(event.settings));
    this.subscribe(PlaybackToggledEvent, () =>
      this.setPlaying(!this.isPlaying),
    );
    this.subscribe(TimeSoughtEvent, (event) => this.seek(event.timeMs));
    this.subscribe(FrameSteppedEvent, (event) => this.stepFrame(event.step));
    window.addEventListener('keydown', (event) => this.onKey(event), {
      signal: this.signal,
    });
    window.addEventListener('hashchange', () => this.readAddress(), {
      signal: this.signal,
    });
    this.readAddress();
    this.frameRequest = requestAnimationFrame((now) => this.tick(now));
  }

  protected override onUnmount(): void {
    if (this.frameRequest !== undefined) {
      cancelAnimationFrame(this.frameRequest);
    }
  }

  private get combatants(): readonly Combatant[] {
    return this.context.combatants;
  }

  private find(id: string | undefined): Combatant | undefined {
    return this.combatants.find((combatant) => combatant.id === id);
  }

  private stage(): Staging {
    const target = this.find(this.settings.target) ?? this.combatants[0]!;
    const { unitSize, loneSize } = this.settings;

    return new Staging(this.striker, target, this.musterFor(target), {
      ranked: unitSize,
      lone: loneSize,
    });
  }

  private musterFor(target: Combatant): Muster {
    const { losses } = this.settings;

    return {
      strikers: BLOCK_FIGURES,
      targets: BLOCK_FIGURES,
      strikerLosses: 0,
      targetLosses: target.standsAlone
        ? 0
        : Math.min(losses, BLOCK_FIGURES - 1),
    };
  }

  private readAddress(): void {
    const [striker, target, time] = location.hash.slice(1).split('/');

    this.striker = this.find(striker) ?? this.striker;
    this.settings = {
      ...this.settings,
      target: this.find(target)?.id ?? this.settings.target,
    };
    this.timeMs = 0;
    this.restage();

    if (time !== undefined) {
      this.seek(Number(time));
    }
  }

  private choose(id: string): void {
    this.striker = this.find(id) ?? this.striker;
    this.timeMs = 0;
    this.restage();
  }

  private chooseNext(): void {
    const index = this.combatants.indexOf(this.striker);
    const next = this.combatants[(index + 1) % this.combatants.length]!;

    this.choose(next.id);
  }

  private apply(settings: ArenaSettings): void {
    this.settings = settings;
    this.restage();
  }

  private restage(): void {
    const { landscape, phase } = this.settings;

    this.staging = this.stage();
    this.timeMs = Math.min(this.timeMs, this.staging.length);
    history.replaceState(
      null,
      '',
      `#${this.striker.id}/${this.staging.target.id}`,
    );
    this.controls.scene.showGround(landscape, phase);
    this.view.showStriker(this.striker.id);
    this.view.showTarget(this.staging.target.id);
    this.view.showPlaying(this.isPlaying);
    this.view.showLength(this.staging.length, this.staging.cues);
    this.view.showFacts(this.facts);
    this.show();
  }

  private setPlaying(isPlaying: boolean): void {
    this.isPlaying = isPlaying;
    this.lastTick = undefined;
    this.view.showPlaying(isPlaying);
  }

  private seek(timeMs: number): void {
    this.setPlaying(false);
    this.timeMs = Math.min(this.staging.length, Math.max(0, timeMs));
    this.show();
  }

  private stepFrame(step: 1 | -1): void {
    const { sheet } = this.striker;
    const frame = this.staging.frameAt(this.timeMs) + step;

    this.seek(sheet.startOf(frame));
  }

  private tick(now: number): void {
    const elapsed = this.lastTick === undefined ? 0 : now - this.lastTick;

    this.lastTick = now;

    if (this.isPlaying) {
      this.advance(elapsed * this.settings.speed);
    }

    this.frameRequest = requestAnimationFrame((next) => this.tick(next));
  }

  private advance(elapsedMs: number): void {
    const next = this.timeMs + elapsedMs;
    const hasEnded = next >= this.staging.length;

    this.timeMs = hasEnded ? 0 : next;

    if (hasEnded && this.settings.playsAllInTurn) {
      this.chooseNext();
    } else {
      this.show();
    }
  }

  private show(): void {
    const { staging, timeMs } = this;
    const frame = staging.frameAt(timeMs) + 1;
    const frames = this.striker.sheet.frames.length;
    const length = Math.round(staging.length);

    this.controls.scene.paint(staging, timeMs);
    this.view.showClock(
      timeMs,
      `F${frame}/${frames} · ${Math.round(timeMs)} / ${length} ms`,
    );
  }

  private get facts(): readonly Fact[] {
    const { sheet } = this.striker;
    const { staging } = this;
    const { naturalWidth, naturalHeight } = sheet.image;
    const layers = sheet.layers.map((layer) => layer.anchor);

    return [
      ['Sound', sheet.strikeSound],
      ['Ranks apart', `${Math.round(staging.distance)} px`],
      ['Frames', String(sheet.frames.length)],
      ['Attack lasts', `${sheet.durationMs} ms`],
      ['Hit at', `${Math.round(staging.hitAt)} ms`],
      ['Layers', layers.join(', ')],
      ['Atlas', `${naturalWidth}×${naturalHeight}`],
    ];
  }

  private onKey(event: KeyboardEvent): void {
    const actions: Readonly<Record<string, () => void>> = {
      ' ': () => this.setPlaying(!this.isPlaying),
      ArrowLeft: () => this.stepFrame(-1),
      ArrowRight: () => this.stepFrame(1),
    };
    const action = actions[event.key];
    const isTyping = TYPING_TAGS.includes(
      (event.target as HTMLElement).tagName,
    );

    if (action && !isTyping) {
      event.preventDefault();
      action();
    }
  }
}
