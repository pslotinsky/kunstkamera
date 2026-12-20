import { html, type TemplateResult } from 'lit-html';

import { View } from '@/lib/View';
import { localization } from '@/ui/common/i18n/i18n';
import { BackChosenEvent } from '@/ui/screens/NewGameScreen/events/BackChosenEvent';
import { NextChosenEvent } from '@/ui/screens/NewGameScreen/events/NextChosenEvent';
import layout from '@/ui/screens/NewGameScreen/NewGameScreen.module.scss';

import type { FamilySelectViews } from './types';

export class FamilySelectView extends View<
  Record<string, never>,
  FamilySelectViews
> {
  protected readonly rootClass = layout.root!;

  protected override get rootSelector(): string {
    return '[data-new-game-step="family"]';
  }

  public get template(): TemplateResult {
    const { views } = this;
    const text = localization.text.title;

    return html`
      <section class="${layout.root} ${layout.hidden}" data-new-game-step="family"
        aria-labelledby="family-heading">
        <div class=${layout.frame} aria-hidden="true"></div>
        <div class=${layout.choices}>
          <header class=${layout.header}>
            <h2 id="family-heading" class=${layout.heading}>${text.chooseFamily}</h2>
          </header>
          ${views.houses.template}
          ${views.ruler.template}
          <div class=${layout.actions}>
            <button class=${layout.action}
              @click=${() => this.publish(new BackChosenEvent())}>
              ${localization.text.common.back}
            </button>
            <button class=${layout.action}
              @click=${() => this.publish(new NextChosenEvent())}>
              ${text.next}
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
