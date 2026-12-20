import { html, nothing, render, type TemplateResult } from 'lit-html';

import goldIconUrl from '@/assets/icons/gold.webp';
import troopsIconUrl from '@/assets/icons/troops.webp';
import type { HireMode } from '@/core/commands/province/HireMonsterCommand';
import type { RangePattern } from '@/core/domain/FifthUnit';
import type { HiredUnit } from '@/core/domain/HiredUnit';
import { getFifthUnitPortraitUrl } from '@/ui/common/art/getFifthUnitPortraitUrl';
import { unitPreview } from '@/ui/common/art/unitPreview';
import { localization } from '@/ui/common/i18n/i18n';

import { CommandDialogView } from './CommandDialogView';
import { rangeGrid } from './range-grid';
import { UnitFocusedEvent } from './UnitFocusedEvent';

import styles from './HireMonster.module.scss';

export interface HireOffer {
  readonly unit: HiredUnit;
  readonly isAffordable: boolean;
}

export interface HireRoster {
  readonly offers: readonly HireOffer[];
  readonly stationed: readonly HiredUnit[];
  readonly stationedCount: number;
  readonly limit: number;
  readonly isFull: boolean;
}

export interface UnitFocus {
  readonly unit: HiredUnit;
  readonly mode: HireMode;
  readonly canAct: boolean;
}

export class HireMonsterDialogView extends CommandDialogView {
  protected override readonly rootClass = styles.root!;
  protected override readonly isOverlay = true;

  protected override get hiddenClass(): string {
    return styles.hidden!;
  }

  public showRoster(roster: HireRoster, focused: string | undefined): void {
    const text = localization.text.commands.hireMonster;

    this.count.textContent = text.stationedCount(
      roster.stationedCount,
      roster.limit,
    );
    render(this.renderRoster(roster, focused), this.roster);
  }

  public showFocus(focus: UnitFocus | undefined): void {
    const text = localization.text.commands.hireMonster;

    render(focus ? this.renderDetail(focus.unit) : nothing, this.detail);
    this.actionButton.disabled = !focus?.canAct;
    this.actionButton.textContent = text.modes[focus?.mode ?? 'hire'];
  }

  protected renderBody(): TemplateResult {
    const text = localization.text.commands.hireMonster;

    return html`
      <h2 class=${styles.title}>
        ${text.title}
        <span class=${styles.count} data-count></span>
      </h2>
      <div data-roster></div>
      <div class=${styles.detail} data-detail></div>
      <footer class=${styles.footer}>
        <button class=${styles.action} type="button" data-act disabled
          @click=${() => this.confirm()}>
          ${text.modes.hire}
        </button>
        <button class=${styles.action} type="button" @click=${() => this.cancel()}>
          ${localization.text.common.back}
        </button>
      </footer>
    `;
  }

  private renderRoster(
    roster: HireRoster,
    focused: string | undefined,
  ): TemplateResult {
    const text = localization.text.commands.hireMonster;

    return html`
      <p class=${styles.groupLabel}>${text.forHire}</p>
      ${
        roster.offers.length > 0
          ? html`<div class=${styles.units} data-offers>
              ${roster.offers.map((offer) =>
                this.renderUnit(offer.unit, focused, this.renderPrice(offer)),
              )}
            </div>`
          : html`<p class=${styles.empty}>${roster.isFull ? text.full : text.empty.hire}</p>`
      }
      ${
        roster.stationed.length > 0
          ? html`
              <p class=${styles.groupLabel}>${text.stationedHere}</p>
              <div class=${styles.units} data-stationed>
                ${roster.stationed.map((unit) =>
                  this.renderUnit(
                    unit,
                    focused,
                    html`<span class=${styles.here}>${text.stationed}</span>`,
                  ),
                )}
              </div>
            `
          : nothing
      }
    `;
  }

  private renderUnit(
    unit: HiredUnit,
    focused: string | undefined,
    caption: TemplateResult,
  ): TemplateResult {
    const isFocused = unit.name === focused;

    return html`
      <button
        class="${styles.unit} ${isFocused ? styles.selected : ''}"
        type="button"
        data-unit=${unit.name}
        aria-pressed=${isFocused ? 'true' : 'false'}
        @click=${() => this.publish(new UnitFocusedEvent(unit.name))}
      >
        <img class=${styles.thumb} src=${getFifthUnitPortraitUrl(unit)} alt="" />
        <span class=${styles.unitName}>${localization.name(unit.name)}</span>
        ${caption}
      </button>
    `;
  }

  private renderPrice(offer: HireOffer): TemplateResult {
    const text = localization.text.commands.hireMonster;

    return html`<span class="${styles.cost} ${offer.isAffordable ? '' : styles.short}">
      ${text.price(offer.unit.cost)}
    </span>`;
  }

  private renderDetail(unit: HiredUnit): TemplateResult {
    const text = localization.text.commands.hireMonster;
    const name = localization.name(unit.name);

    return html`
      <div class=${styles.top}>
        <img class=${styles.portrait} src=${getFifthUnitPortraitUrl(unit)} alt=${name} />
        <div class=${styles.info}>
          <h2 class=${styles.name}>${name}</h2>
          <span class=${styles.kind}>${text.categories[unit.category]}</span>
          <dl class=${styles.facts}>
            <dt class=${styles.factLabel}>
              <img class=${styles.factIcon} src=${troopsIconUrl} alt="" />${text.strength}
            </dt>
            <dd class=${styles.factValue}>${unit.strength}</dd>
            <dt class=${styles.factLabel}>
              <img class=${styles.factIcon} src=${goldIconUrl} alt="" />${text.cost}
            </dt>
            <dd class=${styles.factValue}>${text.price(unit.cost)}</dd>
          </dl>
          <p class=${styles.description}>${localization.description(unit.name)}</p>
        </div>
      </div>
      <div class=${styles.showcase}>
        ${this.renderRange(unit.range)}
        <div class=${styles.previewBox}>
          <span class=${styles.label}>${text.preview}</span>
          <img class=${styles.preview} src=${unitPreview(unit)} alt=${name} />
        </div>
      </div>
    `;
  }

  private renderRange(range: RangePattern): TemplateResult {
    return html`
      <div class=${styles.range}>
        <span class=${styles.label}>
          ${localization.text.commands.hireMonster.attackRange}
        </span>
        <table class=${styles.grid}>
          <tbody>
            ${rangeGrid(range).map(
              (row) => html`<tr>
                ${row.map((cell) => html`<td class=${styles.cell} data-cell=${cell}></td>`)}
              </tr>`,
            )}
          </tbody>
        </table>
      </div>
    `;
  }

  private get count(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-count]')!;
  }

  private get roster(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-roster]')!;
  }

  private get detail(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-detail]')!;
  }

  private get actionButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('[data-act]')!;
  }
}
