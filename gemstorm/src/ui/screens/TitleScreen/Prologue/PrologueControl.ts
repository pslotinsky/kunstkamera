import { Control } from '@/lib/Control';
import { isDefined } from '@/lib/value/isDefined';

import { PrologueBegunEvent } from './events/PrologueBegunEvent';
import { PrologueSkippedEvent } from './events/PrologueSkippedEvent';
import { PrologueView } from './PrologueView';
import { type PrologueAct, STORY, type StoryBeat } from './story';

const LETTER_MS = 38;
const BREATH_MS = 240;
const STOP_MS = 560;
const BREATHS = new Set([',', ';', ':', '—']);
const STOPS = new Set(['.', '!', '?']);
const PAUSE_MS = 2_400;
const FINAL_PAUSE_MS = 4_000;
const STILL = '(prefers-reduced-motion: reduce)';

export interface PrologueHandlers {
  readonly onAct: (act: PrologueAct) => void;
  readonly onBegin: () => void;
  readonly onDone: (completed: boolean) => void;
}

export class PrologueControl extends Control<PrologueView> {
  private beatIndex = 0;
  private letters = 0;
  private timer?: ReturnType<typeof setTimeout> | undefined;
  private handlers?: PrologueHandlers | undefined;

  public constructor() {
    super(PrologueView, {});
  }

  public play(handlers: PrologueHandlers): void {
    this.stop();
    this.handlers = handlers;
    this.view.showGate();
    this.view.focus();
    handlers.onAct('night');
  }

  public stop(isCut = false): void {
    this.cancelTimer();
    this.handlers = undefined;
    this.view.hide(isCut);
  }

  protected override onMount(): void {
    this.subscribe(PrologueBegunEvent, () => this.begin());
    this.subscribe(PrologueSkippedEvent, () => this.finish(false));
  }

  protected override onUnmount(): void {
    this.cancelTimer();
  }

  private begin(): void {
    this.beatIndex = 0;
    this.view.showStory();
    this.handlers?.onBegin();
    this.startBeat();
  }

  private startBeat(): void {
    const beat = STORY[this.beatIndex];

    if (isDefined(beat)) {
      this.letters = 0;
      this.view.startBeat(beat);
      this.handlers?.onAct(beat.act);
      this.typeNext(beat);
    } else {
      this.finish(true);
    }
  }

  private typeNext(beat: StoryBeat): void {
    const { text } = beat.prose;

    this.letters = this.prefersStill ? text.length : this.letters + 1;
    this.view.reveal(this.letters);

    if (this.letters < text.length) {
      const typed = text[this.letters - 1] ?? '';

      this.timer = setTimeout(
        () => this.typeNext(beat),
        LETTER_MS + this.pauseAfter(typed),
      );
    } else {
      this.timer = setTimeout(() => this.nextBeat(), this.pause);
    }
  }

  private nextBeat(): void {
    this.beatIndex += 1;
    this.startBeat();
  }

  private finish(completed: boolean): void {
    const handlers = this.handlers;

    this.stop(!completed);
    handlers?.onDone(completed);
  }

  private pauseAfter(letter: string): number {
    if (STOPS.has(letter)) {
      return STOP_MS;
    }

    return BREATHS.has(letter) ? BREATH_MS : 0;
  }

  private get pause(): number {
    return this.beatIndex === STORY.length - 1 ? FINAL_PAUSE_MS : PAUSE_MS;
  }

  private get prefersStill(): boolean {
    return window.matchMedia?.(STILL).matches ?? false;
  }

  private cancelTimer(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
