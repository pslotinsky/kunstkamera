import { html, type TemplateResult } from 'lit-html';

import type { Family } from '@/core/domain/Family';
import { localization } from '@/ui/common/i18n/i18n';

import { CommandDialogView } from './CommandDialogView';

import styles from './CommandDialog.module.scss';

export class AllyDialogView extends CommandDialogView {
  public askForFamily(): void {
    this.showLines(localization.text.commands.ally.which, '');
    this.confirmButton.disabled = true;
  }

  public showProposal(family: Family, proposer: Family): void {
    const text = localization.text.commands.ally;

    this.showLines(
      text.title(localization.name(family.name)),
      text.comparison(
        localization.name(family.ruler.name),
        family.ruler.stats.charisma,
        family.gems.length,
        proposer.ruler.stats.charisma,
        proposer.gems.length,
      ),
    );
    this.confirmButton.disabled = false;
  }

  public showPact(family: Family, ally: Family, canReplace: boolean): void {
    const text = localization.text.commands.ally;
    const prompt = canReplace ? text.breakOrReplace : text.breakAlliance;

    this.showLines(
      text.peace(localization.name(family.name), localization.name(ally.name)),
      prompt,
    );
    this.confirmButton.disabled = false;
  }

  protected renderBody(): TemplateResult {
    return html`
      <h2 class=${styles.title} data-headline></h2>
      <p class="${styles.prompt} ${styles.section}" data-detail></p>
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

  private showLines(headline: string, detail: string): void {
    this.headline.textContent = headline;
    this.detail.textContent = detail;
    this.detail.classList.toggle(styles.hidden!, detail === '');
  }

  private get headline(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-headline]')!;
  }

  private get detail(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-detail]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
