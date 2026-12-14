import { html, type TemplateResult } from 'lit-html';

import { GiveFoodCommand } from '@/core/commands/province/GiveFoodCommand';
import { localization } from '@/ui/common/i18n/i18n';

import { CommandDialogView } from './CommandDialogView';
import { FoodAmountChosenEvent } from './FoodAmountChosenEvent';

import styles from './CommandDialog.module.scss';

interface GiveFoodDialogContext {
  readonly name: string;
}

export class GiveFoodDialogView extends CommandDialogView<GiveFoodDialogContext> {
  public showAmounts(food: number): void {
    const minimum = Math.min(...GiveFoodCommand.AMOUNTS);
    const prompt = this.element.querySelector<HTMLElement>('[data-prompt]')!;

    this.amounts.hidden = false;
    this.confirmation.hidden = true;
    const text = localization.text.commands.giveFood;

    prompt.textContent = food >= minimum ? text.prompt : text.notEnough;

    const buttons =
      this.element.querySelectorAll<HTMLButtonElement>('[data-amount]');

    for (const button of buttons) {
      button.disabled = Number(button.dataset.amount) > food;
    }
  }

  public showTrainingConfirmation(amount: number): void {
    const prompt = this.element.querySelector<HTMLElement>(
      '[data-training-prompt]',
    )!;

    this.amounts.hidden = true;
    this.confirmation.hidden = false;
    prompt.textContent = localization.text.commands.giveFood.training(amount);
  }

  protected renderBody(): TemplateResult {
    const text = localization.text.commands.giveFood;

    return html`
      <h2 class=${styles.title}>${text.title}</h2>
      <div data-gift-amounts>
        <p class=${styles.prompt} data-prompt>${text.prompt}</p>
        <div class=${styles.options}>
          ${GiveFoodCommand.AMOUNTS.map(
            (amount) => html`<button
              class=${styles.button}
              type="button"
              data-amount=${amount}
              @click=${() => this.publish(new FoodAmountChosenEvent(amount))}
            >
              ${amount}
            </button>`,
          )}
        </div>
        <div class=${styles.footer}>
          <button
            class=${styles.button}
            type="button"
            data-action="cancel"
            @click=${() => this.cancel()}
          >
            ${localization.text.common.nay}
          </button>
        </div>
      </div>
      <div data-gift-confirmation hidden>
        <p class=${styles.prompt} data-training-prompt></p>
        <div class="${styles.actions} ${styles.footer}">
          <button class=${styles.button} type="button" data-action="confirm" @click=${() => this.confirm()}>
            ${localization.text.common.yea}
          </button>
          <button class=${styles.button} type="button" @click=${() => this.cancel()}>
            ${localization.text.common.nay}
          </button>
        </div>
      </div>
    `;
  }

  private get amounts(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-gift-amounts]')!;
  }

  private get confirmation(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-gift-confirmation]')!;
  }
}
