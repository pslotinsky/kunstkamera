import { html, type TemplateResult } from 'lit-html';

import type { Province } from '@/core/domain/Province';
import type { FifthUnitPickerView } from '@/ui/common/FifthUnitPicker/FifthUnitPickerView';
import { localization } from '@/ui/common/i18n/i18n';

import type { AmountFieldView } from '../AmountField/AmountFieldView';
import { CommandDialogView } from './CommandDialogView';

import styles from './CommandDialog.module.scss';

interface AttackDialogContext {
  readonly name: string;
}

type AttackViews = {
  readonly troops: AmountFieldView;
  readonly food: AmountFieldView;
  readonly unit: FifthUnitPickerView;
};

export class AttackDialogView extends CommandDialogView<
  AttackDialogContext,
  AttackViews
> {
  public showTarget(target: Province | undefined): void {
    this.targetPrompt.textContent = target
      ? localization.text.commands.attack.title(localization.province(target))
      : '';
  }

  public showForm(visible: boolean): void {
    this.form.classList.toggle(styles.hidden!, !visible);
  }

  public setTroopsRange(max: number): void {
    this.troopsPrompt.textContent = localization.text.commands.amounts.troops(
      1,
      max,
    );
  }

  public showCommander(name: string, remote: boolean): void {
    const text = localization.text.commands.attack;
    const general = localization.name(name);

    this.commander.textContent = remote
      ? text.ordersFrom(general)
      : text.ledBy(general);
  }

  public setFoodRange(min: number, max: number): void {
    this.foodPrompt.textContent = localization.text.commands.amounts.food(
      min,
      max,
    );
  }

  public showFigures(gold: number, days: number): void {
    this.figures.textContent = localization.text.commands.attack.figures(
      gold,
      days,
    );
  }

  public showUnitChoice(visible: boolean): void {
    this.unitSection.classList.toggle(styles.hidden!, !visible);
  }

  public enableConfirm(enabled: boolean): void {
    this.confirmButton.disabled = !enabled;
  }

  protected renderBody(): TemplateResult {
    return html`
      <h2 class=${styles.title} data-target></h2>
      <div class=${styles.hidden} data-form>
        <p class=${styles.context} data-commander></p>
        <div class=${styles.section}>
          <p class=${styles.prompt} data-troops-prompt></p>
          ${this.views.troops.template}
        </div>
        <div class=${styles.section}>
          <p class=${styles.prompt} data-food-prompt></p>
          ${this.views.food.template}
        </div>
        <div class=${styles.section} data-unit-section>
          <p class=${styles.prompt}>
            ${localization.text.commands.bringFifthUnit}
          </p>
          ${this.views.unit.template}
        </div>
        <p class=${styles.figures} data-figures></p>
        <div class="${styles.actions} ${styles.footer}">
          <button
            class=${styles.button}
            type="button"
            data-action="confirm"
            disabled
            @click=${() => this.confirm()}
          >
            ${localization.text.common.yea}
          </button>
          <button
            class=${styles.button}
            type="button"
            @click=${() => this.cancel()}
          >
            ${localization.text.common.nay}
          </button>
        </div>
      </div>
    `;
  }

  private get targetPrompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-target]')!;
  }

  private get form(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-form]')!;
  }

  private get troopsPrompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-troops-prompt]')!;
  }

  private get commander(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-commander]')!;
  }

  private get foodPrompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-food-prompt]')!;
  }

  private get unitSection(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-unit-section]')!;
  }

  private get figures(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-figures]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
