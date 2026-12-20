import { html, type TemplateResult } from 'lit-html';

import type { Province } from '@/core/domain/Province';
import { localization } from '@/ui/common/i18n/i18n';

import { CommandDialogView } from './CommandDialogView';

import styles from './CommandDialog.module.scss';

export class SearchDialogView extends CommandDialogView {
  public showTarget(target: Province | undefined): void {
    this.targetPrompt.textContent = target
      ? localization.text.commands.search.title(localization.province(target))
      : '';
  }

  public enableConfirm(enabled: boolean): void {
    this.confirmButton.disabled = !enabled;
  }

  protected renderBody(): TemplateResult {
    return html`
      <h2 class=${styles.title} data-target></h2>
      <p class="${styles.prompt} ${styles.section}">
        ${localization.text.commands.search.cost}
      </p>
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

  private get targetPrompt(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-target]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
