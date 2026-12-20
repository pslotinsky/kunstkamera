import { html, type TemplateResult } from 'lit-html';

import { GiveFoodCommand } from '@/core/commands/province/GiveFoodCommand';
import { localization } from '@/ui/common/i18n/i18n';
import type { LedgerView } from '@/ui/common/Ledger/LedgerView';

import { CommandDialogView } from './CommandDialogView';
import { FoodAmountChosenEvent } from './FoodAmountChosenEvent';

import styles from './CommandDialog.module.scss';

interface GiveFoodDialogContext {
  readonly name: string;
}

export class GiveFoodDialogView extends CommandDialogView<
  GiveFoodDialogContext,
  { ledger: LedgerView }
> {
  public showAmounts(food: number): void {
    const minimum = Math.min(...GiveFoodCommand.AMOUNTS);
    const text = localization.text.commands.giveFood;

    this.prompt.textContent = food >= minimum ? text.prompt : text.notEnough;

    for (const button of this.amountButtons) {
      button.disabled = Number(button.dataset.amount) > food;
    }

    this.select(undefined);
  }

  public select(amount: number | undefined): void {
    for (const button of this.amountButtons) {
      const isChosen = Number(button.dataset.amount) === amount;

      button.classList.toggle(styles.selected!, isChosen);
      button.setAttribute('aria-pressed', String(isChosen));
    }

    this.confirmButton.disabled = amount === undefined;
  }

  protected renderBody(): TemplateResult {
    const text = localization.text.commands.giveFood;

    return html`
      <h2 class=${styles.title}>${text.title}</h2>
      <p class=${styles.prompt} data-prompt>${text.prompt}</p>
      <div class=${styles.options}>
        ${GiveFoodCommand.AMOUNTS.map(
          (amount) => html`<button
            class=${styles.button}
            type="button"
            data-amount=${amount}
            aria-pressed="false"
            @click=${() => this.publish(new FoodAmountChosenEvent(amount))}
          >
            ${amount}
          </button>`,
        )}
      </div>
      ${this.views.ledger.template}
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
          data-action="cancel"
          @click=${() => this.cancel()}
        >
          ${localization.text.common.nay}
        </button>
      </div>
    `;
  }

  private get amountButtons(): readonly HTMLButtonElement[] {
    return [
      ...this.element.querySelectorAll<HTMLButtonElement>('[data-amount]'),
    ];
  }

  private get prompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-prompt]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
