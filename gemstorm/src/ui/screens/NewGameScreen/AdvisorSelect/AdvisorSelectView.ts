import { html, type TemplateResult } from 'lit-html';

import { View } from '@/lib/View';
import { localization } from '@/ui/common/i18n/i18n';
import { BackChosenEvent } from '@/ui/screens/NewGameScreen/events/BackChosenEvent';
import { BeginChosenEvent } from '@/ui/screens/NewGameScreen/events/BeginChosenEvent';
import layout from '@/ui/screens/NewGameScreen/NewGameScreen.module.scss';

import type { AdvisorSelectViews } from './types';

export class AdvisorSelectView extends View<
  Record<string, never>,
  AdvisorSelectViews
> {
  protected readonly rootClass = layout.root!;

  protected override get rootSelector(): string {
    return '[data-new-game-step="advisor"]';
  }

  public get template(): TemplateResult {
    const { views } = this;
    const text = localization.text.title;

    return html`
      <section class="${layout.root} ${layout.hidden}" data-new-game-step="advisor"
        aria-labelledby="advisor-heading">
        <div class=${layout.frame} aria-hidden="true"></div>
        <div class=${layout.choices}>
          <header class=${layout.header}>
            <h2 id="advisor-heading" class=${layout.heading}>${text.chooseAdvisor}</h2>
          </header>
          ${views.advisors.template}
          ${views.preview.template}
          <div class=${layout.actions}>
            <button class=${layout.action}
              @click=${() => this.publish(new BackChosenEvent())}>
              ${localization.text.common.back}
            </button>
            <button class=${layout.action}
              @click=${() => this.publish(new BeginChosenEvent())}>
              ${text.begin}
            </button>
          </div>
        </div>
        <div class=${layout.map}>${views.map.template}</div>
      </section>
    `;
  }

  public show(): void {
    this.element.classList.remove(layout.hidden!);
  }

  public hide(): void {
    this.element.classList.add(layout.hidden!);
  }
}
