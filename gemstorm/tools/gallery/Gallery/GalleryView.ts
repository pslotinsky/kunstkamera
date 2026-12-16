import { html, type TemplateResult } from 'lit-html';

import { View } from '@/lib/View';
import { LANGUAGE_NAMES, LANGUAGES } from '@/ui/common/i18n/languages';
import type { Language } from '@/ui/common/i18n/types';

import type { Story } from '../stories/Story';
import { LanguageChosenEvent } from './LanguageChosenEvent';
import { StoryChosenEvent } from './StoryChosenEvent';

import styles from './Gallery.module.scss';

const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;

export interface GalleryContext {
  readonly stories: readonly Story[];
}

export class GalleryView extends View<GalleryContext> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    return html`
      <div class=${styles.root}>
        <nav class=${styles.index}>
          <header class=${styles.header}>
            <h1 class=${styles.title}>Gallery</h1>
            <div class=${styles.languages}>
              ${LANGUAGES.map((language) => this.renderLanguage(language))}
            </div>
          </header>
          ${this.groups.map((group) => this.renderGroup(group))}
        </nav>
        <main class=${styles.stage}>
          <div class=${styles.frame}></div>
        </main>
      </div>
    `;
  }

  public get frame(): HTMLElement {
    return this.element.querySelector<HTMLElement>(`.${styles.frame}`)!;
  }

  public showStory(id: string): void {
    this.element
      .querySelectorAll<HTMLElement>('[data-story]')
      .forEach((button) => {
        button.setAttribute(
          'aria-current',
          String(button.dataset.story === id),
        );
      });
  }

  public showLanguage(language: Language): void {
    this.element
      .querySelectorAll<HTMLElement>('[data-language]')
      .forEach((button) => {
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.language === language),
        );
      });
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

  private renderLanguage(language: Language): TemplateResult {
    return html`
      <button
        class=${styles.language}
        type="button"
        data-language=${language}
        @click=${() => this.publish(new LanguageChosenEvent(language))}
      >
        ${LANGUAGE_NAMES[language]}
      </button>
    `;
  }

  private renderGroup(group: string): TemplateResult {
    const stories = this.context.stories.filter(
      (story) => story.group === group,
    );

    return html`
      <section class=${styles.group}>
        <h2 class=${styles.groupTitle}>${group}</h2>
        ${stories.map((story) => this.renderStory(story))}
      </section>
    `;
  }

  private renderStory(story: Story): TemplateResult {
    return html`
      <button
        class=${styles.story}
        type="button"
        data-story=${story.id}
        @click=${() => this.publish(new StoryChosenEvent(story.id))}
      >
        ${story.name}
      </button>
    `;
  }

  private get groups(): readonly string[] {
    return [...new Set(this.context.stories.map((story) => story.group))];
  }

  private get stage(): HTMLElement {
    return this.element.querySelector<HTMLElement>(`.${styles.stage}`)!;
  }

  private fitFrame(): void {
    const scale = Math.min(
      this.stage.clientWidth / FRAME_WIDTH,
      this.stage.clientHeight / FRAME_HEIGHT,
    );

    this.frame.style.setProperty('--frame-scale', String(scale));
  }
}
