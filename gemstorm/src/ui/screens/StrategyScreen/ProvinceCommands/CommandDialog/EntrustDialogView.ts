import { html, nothing, render, type TemplateResult } from 'lit-html';

import type { EntrustMode } from '@/core/commands/province/EntrustCommand';
import type { Family } from '@/core/domain/Family';
import type { General } from '@/core/domain/General';
import type { Province } from '@/core/domain/Province';
import { getFamilyCrestUrl } from '@/ui/common/art/getFamilyCrestUrl';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { localization } from '@/ui/common/i18n/i18n';

import { CommandDialogView } from './CommandDialogView';

import styles from './CommandDialog.module.scss';

interface EntrustDialogContext {
  readonly name: string;
}

export class EntrustDialogView extends CommandDialogView<EntrustDialogContext> {
  public showTarget(province: Province | undefined, mode: EntrustMode): void {
    const text = localization.text.commands.entrust;
    const place = province ? localization.province(province) : '';

    this.title.textContent =
      province && mode === 'entrust' ? text.title(place) : place;
    render(
      province ? this.renderSituation(province, mode) : nothing,
      this.situation,
    );
    this.confirmButton.textContent = text.actions[mode];
    this.footer.classList.toggle(styles.hidden!, !province);
  }

  protected renderBody(): TemplateResult {
    return html`
      <h2 class=${styles.title} data-title></h2>
      <div data-situation></div>
      <div
        class="${styles.actions} ${styles.footer} ${styles.hidden}"
        data-footer
      >
        <button
          class=${styles.button}
          type="button"
          data-action="confirm"
          @click=${() => this.confirm()}
        ></button>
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

  private renderSituation(
    province: Province,
    mode: EntrustMode,
  ): TemplateResult {
    return html`
      <div class=${styles.situation}>
        ${this.renderFace(province)}
        <p class=${styles.situationText}>${this.describe(province, mode)}</p>
      </div>
    `;
  }

  private renderFace(province: Province): TemplateResult | typeof nothing {
    const { governor, family } = province;

    return governor
      ? html`<img class=${styles.portrait} src=${getGeneralPortraitUrl(governor)} alt="" />`
      : this.renderEmblem(family);
  }

  private renderEmblem(
    family: Family | undefined,
  ): TemplateResult | typeof nothing {
    return family
      ? html`<img class=${styles.emblem} src=${getFamilyCrestUrl(family)} alt="" />`
      : nothing;
  }

  private describe(province: Province, mode: EntrustMode): string {
    const { governor } = province;

    return governor
      ? this.describeRule(governor, province, mode)
      : this.describeSelfRule(province, mode);
  }

  private describeRule(
    governor: General,
    province: Province,
    mode: EntrustMode,
  ): string {
    const text = localization.text.commands.entrust;
    const lord = localization.name(governor.name);
    const place = localization.name(province.name);

    return mode === 'entrust' ? text.willRule(lord, place) : text.rules(lord);
  }

  private describeSelfRule(province: Province, mode: EntrustMode): string {
    const text = localization.text.commands.entrust;
    const place = localization.name(province.name);

    return mode === 'entrust' ? text.willRunItself(place) : text.runsItself;
  }

  private get title(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-title]')!;
  }

  private get situation(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-situation]')!;
  }

  private get footer(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-footer]')!;
  }

  private get confirmButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(
      'button[data-action="confirm"]',
    )!;
  }
}
