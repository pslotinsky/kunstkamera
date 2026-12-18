import { html, render, type TemplateResult } from 'lit-html';

import type { Phase } from '@/core/domain/BattleClock';
import type { Landscape } from '@/core/domain/Province';
import { View } from '@/lib/View';
import type { AttackSceneView } from '@/ui/common/AttackScene/AttackSceneView';
import type { Cue } from '@/ui/common/AttackScene/sprites/AttackSheet';
import type { Combatant } from '@/ui/common/AttackScene/sprites/Combatant';
import { FIELD } from '@/ui/common/AttackScene/staging/Formation';

import type { ArenaSettings } from './ArenaSettings';
import { FrameSteppedEvent } from './events/FrameSteppedEvent';
import { PlaybackToggledEvent } from './events/PlaybackToggledEvent';
import { SettingsChangedEvent } from './events/SettingsChangedEvent';
import { StrikerChosenEvent } from './events/StrikerChosenEvent';
import { TimeSoughtEvent } from './events/TimeSoughtEvent';

import styles from './Arena.module.scss';

const LANDSCAPES: readonly Landscape[] = ['woods', 'mountain', 'river', 'snow'];
const PHASES: readonly Phase[] = ['sunrise', 'noon', 'sunset', 'midnight'];
const LOSSES: readonly number[] = [0, 3, 6, 11];
const SIZES: readonly number[] = [1, 1.15, 1.25, 1.5, 1.75, 2];
const SPEEDS: readonly number[] = [1, 0.5, 0.25, 0.1];

export type Fact = readonly [label: string, value: string];

export interface ArenaContext {
  readonly combatants: readonly Combatant[];
  readonly settings: ArenaSettings;
}

export class ArenaView extends View<ArenaContext, { scene: AttackSceneView }> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    const { combatants, settings } = this.context;

    return html`
      <div class=${styles.root}>
        <nav class=${styles.index}>
          <h1 class=${styles.title}>Arena</h1>
          <form class=${styles.settings} @input=${() => this.publishSettings()}>
            ${this.renderChoice(
              'Target',
              'target',
              combatants.map((combatant) => combatant.id),
              settings.target,
            )}
            ${this.renderChoice(
              'Landscape',
              'landscape',
              LANDSCAPES,
              settings.landscape,
            )}
            ${this.renderChoice('Time of day', 'phase', PHASES, settings.phase)}
            ${this.renderChoice(
              'Unit size',
              'unitSize',
              SIZES,
              settings.unitSize,
            )}
            ${this.renderChoice(
              'Lone unit size',
              'loneSize',
              SIZES,
              settings.loneSize,
            )}
            ${this.renderChoice('Losses', 'losses', LOSSES, settings.losses)}
            ${this.renderChoice('Speed', 'speed', SPEEDS, settings.speed)}
            <label class=${styles.check}>
              <input
                type="checkbox"
                name="playsAllInTurn"
                ?checked=${settings.playsAllInTurn}
              />
              Play all in turn
            </label>
          </form>
          <h2 class=${styles.groupTitle}>Striker</h2>
          ${combatants.map((combatant) => this.renderStriker(combatant))}
        </nav>
        <main class=${styles.main}>
          <div class=${styles.stage}>
            <div class=${styles.frame}>${this.views.scene.template}</div>
          </div>
          <footer class=${styles.transport}>
            <button
              class=${styles.button}
              type="button"
              data-play
              @click=${() => this.publish(new PlaybackToggledEvent())}
            ></button>
            ${this.renderStepButton(-1, 'Previous frame')}
            ${this.renderStepButton(1, 'Next frame')}
            <div class=${styles.track}>
              <input
                class=${styles.timeline}
                type="range"
                min="0"
                step="1"
                data-timeline
                @input=${() => this.publishTime()}
              />
              <div class=${styles.cues} data-cues></div>
            </div>
            <output class=${styles.clock} data-clock></output>
          </footer>
          <dl class=${styles.facts} data-facts></dl>
        </main>
      </div>
    `;
  }

  public showStriker(id: string): void {
    this.element
      .querySelectorAll<HTMLElement>('[data-striker]')
      .forEach((button) => {
        button.setAttribute(
          'aria-current',
          String(button.dataset.striker === id),
        );
      });
  }

  public showTarget(id: string): void {
    this.field<HTMLSelectElement>('target').value = id;
  }

  public showPlaying(isPlaying: boolean): void {
    this.playButton.textContent = isPlaying ? 'Pause' : 'Play';
  }

  public showLength(lengthMs: number, cues: readonly Cue[]): void {
    this.timeline.max = String(Math.round(lengthMs));
    render(
      cues.map((cue) => this.renderCue(cue, lengthMs)),
      this.cueStrip,
    );
  }

  public showClock(timeMs: number, caption: string): void {
    this.timeline.value = String(Math.round(timeMs));
    this.clock.textContent = caption;
  }

  public showFacts(facts: readonly Fact[]): void {
    render(
      facts.map(
        ([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`,
      ),
      this.factList,
    );
  }

  protected override onMount(): void {
    const observer = new ResizeObserver(() => this.fitFrame());

    observer.observe(this.stage);
    this.lifetime.signal.addEventListener(
      'abort',
      () => observer.disconnect(),
      { once: true },
    );
  }

  private renderStepButton(step: 1 | -1, label: string): TemplateResult {
    const mirror = step === -1 ? styles.backward : '';

    return html`
      <button
        class=${styles.button}
        type="button"
        aria-label=${label}
        @click=${() => this.publish(new FrameSteppedEvent(step))}
      >
        <svg class="${styles.stepIcon} ${mirror}" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 1 L9 5 L2 9 Z" fill="currentColor" />
        </svg>
      </button>
    `;
  }

  private renderCue(cue: Cue, lengthMs: number): TemplateResult {
    return html`
      <span class=${styles.cue} style="left: ${(100 * cue.timeMs) / lengthMs}%">
        ▲ ${cue.name} ${Math.round(cue.timeMs)}
      </span>
    `;
  }

  private renderChoice(
    label: string,
    name: keyof ArenaSettings,
    options: readonly (string | number)[],
    chosen: string | number,
  ): TemplateResult {
    return html`
      <label class=${styles.choice}>
        <span class=${styles.label}>${label}</span>
        <select class=${styles.select} name=${name}>
          ${options.map(
            (option) => html`
              <option value=${option} ?selected=${option === chosen}>
                ${option}
              </option>
            `,
          )}
        </select>
      </label>
    `;
  }

  private renderStriker(combatant: Combatant): TemplateResult {
    return html`
      <button
        class=${styles.striker}
        type="button"
        data-striker=${combatant.id}
        @click=${() => this.publish(new StrikerChosenEvent(combatant.id))}
      >
        <span>${combatant.name}</span>
      </button>
    `;
  }

  private publishSettings(): void {
    this.publish(
      new SettingsChangedEvent({
        target: this.field<HTMLSelectElement>('target').value,
        landscape: this.field<HTMLSelectElement>('landscape')
          .value as Landscape,
        phase: this.field<HTMLSelectElement>('phase').value as Phase,
        unitSize: Number(this.field<HTMLSelectElement>('unitSize').value),
        loneSize: Number(this.field<HTMLSelectElement>('loneSize').value),
        losses: Number(this.field<HTMLSelectElement>('losses').value),
        speed: Number(this.field<HTMLSelectElement>('speed').value),
        playsAllInTurn: this.field<HTMLInputElement>('playsAllInTurn').checked,
      }),
    );
  }

  private publishTime(): void {
    this.publish(new TimeSoughtEvent(Number(this.timeline.value)));
  }

  private fitFrame(): void {
    const scale = Math.min(
      this.stage.clientWidth / FIELD.width,
      this.stage.clientHeight / FIELD.height,
    );

    this.frame.style.setProperty('--frame-scale', String(scale));
  }

  private field<Field extends HTMLElement>(name: keyof ArenaSettings): Field {
    return this.element.querySelector<Field>(`[name="${name}"]`)!;
  }

  private get stage(): HTMLElement {
    return this.element.querySelector<HTMLElement>(`.${styles.stage}`)!;
  }

  private get frame(): HTMLElement {
    return this.element.querySelector<HTMLElement>(`.${styles.frame}`)!;
  }

  private get playButton(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-play]')!;
  }

  private get timeline(): HTMLInputElement {
    return this.element.querySelector<HTMLInputElement>('[data-timeline]')!;
  }

  private get cueStrip(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-cues]')!;
  }

  private get clock(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-clock]')!;
  }

  private get factList(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-facts]')!;
  }
}
