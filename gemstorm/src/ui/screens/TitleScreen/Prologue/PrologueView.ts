import { html, type TemplateResult } from 'lit-html';

import oopLogoUrl from '@/assets/title/oop.webp';
import { View } from '@/lib/View';
import { localization } from '@/ui/common/i18n/i18n';
import type { Prose } from '@/ui/common/i18n/prose';
import { proseNodes } from '@/ui/common/i18n/proseNodes';

import { PrologueBegunEvent } from './events/PrologueBegunEvent';
import { PrologueSkippedEvent } from './events/PrologueSkippedEvent';
import type { StoryBeat } from './story';

import styles from './Prologue.module.scss';

const RESERVED_KEYS = new Set([
  'Tab',
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
]);

export class PrologueView extends View {
  protected readonly rootClass = styles.root!;

  private beat?: Prose | undefined;
  private isWaiting = false;

  public get template(): TemplateResult {
    const text = localization.text.title;

    return html`
      <section class=${styles.root} aria-label=${text.prologue} tabindex="-1" hidden>
        <div class=${styles.shade}></div>
        <div class=${styles.panel}>
          <p class=${styles.spoken} aria-live="polite" data-prologue-spoken></p>
          <div class=${styles.story} aria-hidden="true" data-prologue-story></div>
        </div>
        <div class=${styles.column}>
          <p class=${styles.gameName}>Gemstorm</p>
          <p class=${styles.gate} data-prologue-gate>${text.pressAnyKey}</p>
        </div>
        <div class=${styles.credit}>
          <p class=${styles.creditLabel}>${text.developedBy}</p>
          <img class=${styles.creditLogo} src=${oopLogoUrl}
            alt="Ork Oriented Programming" draggable="false" />
        </div>
        <button class=${styles.skip} type="button" data-prologue-skip>
          ${text.pressAnyKeyToSkip}
        </button>
      </section>
    `;
  }

  public get isVisible(): boolean {
    return !this.element.hidden;
  }

  public showGate(): void {
    this.story.replaceChildren();
    this.spoken.textContent = '';
    this.isWaiting = true;
    this.element.classList.add(styles.waiting!);
    this.element.hidden = false;
  }

  public showStory(): void {
    this.isWaiting = false;
    this.element.classList.remove(styles.waiting!);
  }

  public hide(isCut = false): void {
    this.beat = undefined;
    this.element.classList.toggle(styles.cut!, isCut);
    this.element.hidden = true;
  }

  public startBeat(beat: StoryBeat): void {
    const line = document.createElement('p');

    for (const told of this.story.children) {
      told.classList.add(styles.told!);
    }

    line.className = styles.line!;
    line.append(this.createPart(), this.createPart(styles.unwritten));
    this.story.append(line);
    this.spoken.textContent = beat.prose.text;
    this.beat = beat.prose;
  }

  public reveal(letters: number): void {
    const line = this.story.lastElementChild;
    const prose = this.beat;

    if (line && prose) {
      const [written, unwritten] = line.children;

      written!.replaceChildren(...proseNodes(prose, 0, letters));
      unwritten!.replaceChildren(...proseNodes(prose, letters));
    }
  }

  public focus(): void {
    this.element.focus({ preventScroll: true });
  }

  protected override onMount(): void {
    const { signal } = this.lifetime;

    window.addEventListener('click', (event) => this.skip(event), { signal });
    window.addEventListener('keydown', (event) => this.skipOnKey(event), {
      signal,
    });
  }

  private createPart(className?: string): HTMLSpanElement {
    const part = document.createElement('span');

    if (className) {
      part.className = className;
    }

    return part;
  }

  private skipOnKey(event: KeyboardEvent): void {
    const { key, altKey, ctrlKey, metaKey, isComposing } = event;
    const isShortcut = altKey || ctrlKey || metaKey || /^F\d+$/.test(key);

    if (!isShortcut && !isComposing && !RESERVED_KEYS.has(key)) {
      this.skip(event);
    }
  }

  private skip(event: Event): void {
    if (this.isVisible && !event.defaultPrevented) {
      event.preventDefault();
      this.publish(
        this.isWaiting ? new PrologueBegunEvent() : new PrologueSkippedEvent(),
      );
    }
  }

  private get story(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-prologue-story]')!;
  }

  private get spoken(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-prologue-spoken]')!;
  }
}
