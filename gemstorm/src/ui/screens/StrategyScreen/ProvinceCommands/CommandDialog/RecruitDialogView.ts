import { html, type TemplateResult } from 'lit-html';

import { localization } from '@/ui/common/i18n/i18n';

import type { AmountFieldView } from '../AmountField/AmountFieldView';
import { CommandDialogView } from './CommandDialogView';

import styles from './CommandDialog.module.scss';

interface RecruitDialogContext {
  readonly name: string;
}

export class RecruitDialogView extends CommandDialogView<
  RecruitDialogContext,
  { troops: AmountFieldView }
> {
  public setRange(max: number): void {
    const { amounts, recruit } = localization.text.commands;

    this.prompt.textContent =
      max > 0 ? amounts.troops(0, max) : recruit.notEnoughGold;
  }

  public enableConfirm(enabled: boolean): void {
    this.confirmButton.disabled = !enabled;
  }

  protected renderBody(): TemplateResult {
    return html`
      <h2 class=${styles.title}>${localization.text.commands.recruit.title}</h2>
      <p class=${styles.prompt} data-prompt></p>
      <div class=${styles.section}>${this.views.troops.template}</div>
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

  private get prompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-prompt]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
