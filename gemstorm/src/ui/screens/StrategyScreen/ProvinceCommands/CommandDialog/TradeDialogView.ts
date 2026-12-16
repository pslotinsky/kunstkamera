import { html, type TemplateResult } from 'lit-html';

import type { TradeDirection } from '@/core/commands/province/TradeCommand';
import { localization } from '@/ui/common/i18n/i18n';
import type { LedgerView } from '@/ui/common/Ledger/LedgerView';

import type { AmountFieldView } from '../AmountField/AmountFieldView';
import { CommandDialogView } from './CommandDialogView';

import styles from './CommandDialog.module.scss';

interface TradeDialogContext {
  readonly name: string;
}

export class TradeDialogView extends CommandDialogView<
  TradeDialogContext,
  { amount: AmountFieldView; ledger: LedgerView }
> {
  public showDirection(
    direction: TradeDirection | undefined,
    rate: string,
  ): void {
    this.title.textContent = direction
      ? localization.text.commands.trade.titles[direction]
      : '';
    this.rate.textContent = rate;
  }

  public setRange(
    direction: TradeDirection | undefined,
    minimum: number,
    maximum: number,
  ): void {
    const text = localization.text.commands.trade;
    const prompt = direction === 'sell' ? text.sellRange : text.buyRange;

    this.range.textContent =
      maximum >= minimum && maximum > 0
        ? prompt(minimum, maximum)
        : text.unavailable;
  }

  public enableConfirm(enabled: boolean): void {
    this.confirmButton.disabled = !enabled;
  }

  protected renderBody(): TemplateResult {
    return html`
      <h2 class=${styles.title} data-title></h2>
      <p class=${styles.context} data-rate></p>
      <p class=${styles.prompt} data-range></p>
      ${this.views.amount.template}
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
          @click=${() => this.cancel()}
        >
          ${localization.text.common.nay}
        </button>
      </div>
    `;
  }

  private get title(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-title]')!;
  }

  private get rate(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-rate]')!;
  }

  private get range(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-range]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
