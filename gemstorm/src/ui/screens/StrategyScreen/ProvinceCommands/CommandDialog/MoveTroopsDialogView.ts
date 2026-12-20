import { html, type TemplateResult } from 'lit-html';

import type { Province } from '@/core/domain/Province';
import type { FifthUnitPickerView } from '@/ui/common/FifthUnitPicker/FifthUnitPickerView';
import { localization } from '@/ui/common/i18n/i18n';

import type { AmountFieldView } from '../AmountField/AmountFieldView';
import { CommandDialogView } from './CommandDialogView';

import styles from './CommandDialog.module.scss';

type Resource = 'gold' | 'food' | 'troops';

const RESOURCES: readonly Resource[] = ['troops', 'food', 'gold'];

interface MoveTroopsDialogContext {
  readonly name: string;
}

type MoveTroopsViews = Record<Resource, AmountFieldView> & {
  readonly carry: FifthUnitPickerView;
};

export class MoveTroopsDialogView extends CommandDialogView<
  MoveTroopsDialogContext,
  MoveTroopsViews
> {
  public showTarget(target: Province | undefined): void {
    if (target) {
      const text = localization.text.commands.moveTroops;
      const province = localization.province(target);

      this.targetPrompt.textContent = target.isNeutral()
        ? text.claimTitle(province)
        : text.title(province);
    } else {
      this.targetPrompt.textContent = '';
    }
  }

  public showAmounts(visible: boolean): void {
    this.amounts.classList.toggle(styles.hidden!, !visible);
    this.footer.classList.toggle(styles.hidden!, !visible);
  }

  public setRange(resource: Resource, max: number): void {
    this.range(resource).textContent = localization.text.commands.amounts[
      resource
    ](0, max);
  }

  public showCarry(visible: boolean): void {
    this.carrySection.classList.toggle(styles.hidden!, !visible);
  }

  public enableConfirm(enabled: boolean): void {
    this.confirmButton.disabled = !enabled;
  }

  protected renderBody(): TemplateResult {
    return html`
      <h2 class=${styles.title} data-target></h2>
      <div class="${styles.section} ${styles.hidden}" data-amounts>
        ${RESOURCES.map((resource) => this.renderAmount(resource))}
      </div>
      <div class="${styles.section} ${styles.hidden}" data-carry-section>
        <p class=${styles.prompt}>
          ${localization.text.commands.bringFifthUnit}
        </p>
        ${this.views.carry.template}
      </div>
      <div
        class="${styles.actions} ${styles.footer} ${styles.hidden}"
        data-footer
      >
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
    `;
  }

  private renderAmount(resource: Resource): TemplateResult {
    return html`
      <div class=${styles.section}>
        <p class=${styles.prompt} data-range=${resource}></p>
        ${this.views[resource].template}
      </div>
    `;
  }

  private range(resource: Resource): HTMLElement {
    return this.element.querySelector<HTMLElement>(
      `[data-range="${resource}"]`,
    )!;
  }

  private get amounts(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-amounts]')!;
  }

  private get footer(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-footer]')!;
  }

  private get carrySection(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-carry-section]')!;
  }

  private get targetPrompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-target]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
