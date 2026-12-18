import { html, type TemplateResult } from 'lit-html';

import { View } from '@/lib/View';
import { localization } from '@/ui/common/i18n/i18n';
import { LANGUAGE_NAMES, LANGUAGES } from '@/ui/common/i18n/languages';
import type { Language } from '@/ui/common/i18n/types';

import { IntroToggledEvent } from './events/IntroToggledEvent';
import { LanguageChosenEvent } from './events/LanguageChosenEvent';
import { MuteChangedEvent } from './events/MuteChangedEvent';
import { OptionsClosedEvent } from './events/OptionsClosedEvent';
import type { OptionsContext, OptionsViews } from './types';

import styles from './Options.module.scss';

export class OptionsView extends View<OptionsContext, OptionsViews> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    const { views } = this;
    const { master } = this.context.sounds;
    const text = localization.text.options;

    return html`
      <dialog class=${styles.root} aria-labelledby="options-heading"
        @close=${() => this.publish(new OptionsClosedEvent())}>
        <h2 id="options-heading" class=${styles.heading}>${text.heading}</h2>
        <div class=${styles.sounds}>
          <label class=${styles.masterToggle}>
            <span>${text.allSounds}</span>
            <input type="checkbox" role="switch" class=${styles.masterSwitch}
              data-master-toggle ?checked=${master.isEnabled}
              @change=${(event: Event) => this.changeMute(event)} />
          </label>
          ${views.music.template}
          ${views.sfx.template}
        </div>
        <div class=${styles.languageRow}>
          <span id="options-language">${text.language}</span>
          <div class=${styles.languages} role="group"
            aria-labelledby="options-language">
            ${LANGUAGES.map((language) => this.renderLanguage(language))}
          </div>
        </div>
        <label class=${styles.introToggle}>
          <span>${text.playIntro}</span>
          <input type="checkbox" role="switch" class=${styles.switch} data-intro-toggle
            @change=${(event: Event) => this.toggleIntro(event)} />
        </label>
        <form class=${styles.footer} method="dialog">
          <button class=${styles.back}>${localization.text.common.back}</button>
        </form>
      </dialog>
    `;
  }

  public show(introEnabled: boolean, languageBlocked: boolean): void {
    this.introToggle.checked = introEnabled;
    this.languageButtons.forEach((button) => {
      button.disabled = languageBlocked;
    });
    this.dialog.showModal();
  }

  private renderLanguage(language: Language): TemplateResult {
    const isCurrent = language === localization.current;

    return html`<button
      type="button"
      class="${styles.language} ${isCurrent ? styles.currentLanguage : ''}"
      lang=${language}
      data-language=${language}
      aria-pressed=${isCurrent}
      @click=${() => this.publish(new LanguageChosenEvent(language))}
    >
      ${LANGUAGE_NAMES[language]}
    </button>`;
  }

  private changeMute(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      const muted = !event.currentTarget.checked;

      this.publish(new MuteChangedEvent(muted));
    }
  }

  private toggleIntro(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.publish(new IntroToggledEvent(event.currentTarget.checked));
    }
  }

  private get introToggle(): HTMLInputElement {
    return this.element.querySelector<HTMLInputElement>('[data-intro-toggle]')!;
  }

  private get languageButtons(): NodeListOf<HTMLButtonElement> {
    return this.element.querySelectorAll<HTMLButtonElement>('[data-language]');
  }

  private get dialog(): HTMLDialogElement {
    return this.element as HTMLDialogElement;
  }
}
