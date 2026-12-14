import { html, type TemplateResult } from 'lit-html';

import goldIconUrl from '@/assets/icons/gold.webp';
import troopsIconUrl from '@/assets/icons/troops.webp';
import type { HireMode } from '@/core/commands/province/HireMonsterCommand';
import type { RangePattern } from '@/core/domain/FifthUnit';
import type { HiredUnit } from '@/core/domain/HiredUnit';
import { isDefined } from '@/lib/value/isDefined';
import { getFifthUnitPortraitUrl } from '@/ui/common/art/getFifthUnitPortraitUrl';
import { unitPreview } from '@/ui/common/art/unitPreview';
import { localization } from '@/ui/common/i18n/i18n';

import { CommandDialogView } from './CommandDialogView';
import { HireModeSelectedEvent } from './HireModeSelectedEvent';
import { rangeGrid } from './range-grid';
import { UnitFocusedEvent } from './UnitFocusedEvent';

import styles from './HireMonster.module.scss';

export interface UnitDetail {
  readonly unit: HiredUnit;
  readonly actionLabel: string;
  readonly enabled: boolean;
}

const MODES: readonly HireMode[] = ['hire', 'dismiss'];

export class HireMonsterDialogView extends CommandDialogView {
  protected override readonly rootClass = styles.root!;
  protected override readonly isOverlay = true;

  protected override get hiddenClass(): string {
    return styles.hidden!;
  }

  public showMode(mode: HireMode): void {
    for (const button of this.modeButtons) {
      button.classList.toggle(styles.selected!, button.dataset.mode === mode);
    }

    this.actionButton.textContent =
      localization.text.commands.hireMonster.modes[mode];
  }

  public showUnits(units: readonly HiredUnit[], mode: HireMode): void {
    this.units.innerHTML = units.length
      ? units.map((unit) => this.renderUnit(unit)).join('')
      : `<p class=${styles.empty}>${localization.text.commands.hireMonster.empty[mode]}</p>`;
  }

  public focusUnit(name: string): void {
    for (const unit of this.unitButtons) {
      unit.classList.toggle(styles.selected!, unit.dataset.unit === name);
    }
  }

  public showDetail(detail: UnitDetail | undefined): void {
    this.detail.innerHTML = detail ? this.renderDetail(detail) : '';
    this.actionButton.disabled = !detail?.enabled;

    if (detail) {
      this.actionButton.textContent = detail.actionLabel;
    }
  }

  protected override onMount(): void {
    super.onMount();

    this.element.addEventListener('click', (event) => this.onClick(event), {
      signal: this.lifetime.signal,
    });
  }

  protected renderBody(): TemplateResult {
    const text = localization.text.commands.hireMonster;

    return html`
      <h2 class=${styles.title}>${text.title}</h2>
      <div class=${styles.modes}>
        ${MODES.map(
          (mode) => html`<button
            class=${styles.mode}
            type="button"
            data-mode=${mode}
          >
            ${text.modes[mode]}
          </button>`,
        )}
      </div>
      <div class=${styles.units} data-units></div>
      <div class=${styles.detail} data-detail></div>
      <footer class=${styles.footer}>
        <button class=${styles.action} type="button" data-act disabled>
          ${text.modes.hire}
        </button>
        <button class=${styles.back} type="button" @click=${() => this.cancel()}>
          ${localization.text.common.back}
        </button>
      </footer>
    `;
  }

  private renderUnit(unit: HiredUnit): string {
    const text = localization.text.commands.hireMonster;

    return `
      <button class=${styles.unit} type="button" data-unit="${unit.name}">
        <img class=${styles.thumb} src="${getFifthUnitPortraitUrl(unit)}" alt="" />
        <span class=${styles.unitName}>${localization.name(unit.name)}</span>
        <span class=${styles.cost}><img class=${styles.costIcon} src="${goldIconUrl}" alt="${text.gold}" />${unit.cost}</span>
      </button>
    `;
  }

  private renderDetail(detail: UnitDetail): string {
    const { unit } = detail;
    const text = localization.text.commands.hireMonster;
    const name = localization.name(unit.name);

    return `
      <div class=${styles.top}>
        <img class=${styles.portrait} src="${getFifthUnitPortraitUrl(unit)}" alt="${name}" />
        <div class=${styles.info}>
          <h2 class=${styles.name}>${name}</h2>
          <span class=${styles.kind}>${text.categories[unit.category]}</span>
          <div class=${styles.facts}>
            <span class=${styles.fact}><img class=${styles.factIcon} src="${troopsIconUrl}" alt="${text.strength}" />${unit.strength}</span>
            <span class=${styles.fact}><img class=${styles.factIcon} src="${goldIconUrl}" alt="${text.cost}" />${unit.cost}</span>
          </div>
          <p class=${styles.description}>${localization.description(unit.name)}</p>
        </div>
      </div>
      <div class=${styles.showcase}>
        ${this.renderRange(unit.range)}
        ${this.renderPreview(unit)}
      </div>
    `;
  }

  private renderRange(range: RangePattern): string {
    const rows = rangeGrid(range)
      .map((row) => {
        const cells = row
          .map((cell) => `<td class=${styles.cell} data-cell="${cell}"></td>`)
          .join('');

        return `<tr>${cells}</tr>`;
      })
      .join('');

    return `
      <div class=${styles.range}>
        <span class=${styles.label}>${localization.text.commands.hireMonster.attackRange}</span>
        <table class=${styles.grid}>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  private renderPreview(unit: HiredUnit): string {
    const text = localization.text.commands.hireMonster;

    return `
      <div class=${styles.previewBox}>
        <span class=${styles.label}>${text.preview}</span>
        <img class=${styles.preview} src="${unitPreview(unit)}" alt="${localization.name(unit.name)}" />
      </div>
    `;
  }

  private onClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const mode = target.closest<HTMLElement>('[data-mode]');
    const unit = target.closest<HTMLElement>('[data-unit]');

    if (target.closest('[data-act]')) {
      this.confirm();
    } else if (isDefined(mode?.dataset.mode)) {
      this.publish(new HireModeSelectedEvent(mode.dataset.mode as HireMode));
    } else if (isDefined(unit?.dataset.unit)) {
      this.publish(new UnitFocusedEvent(unit.dataset.unit));
    }
  }

  private get units(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-units]')!;
  }

  private get detail(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-detail]')!;
  }

  private get unitButtons(): NodeListOf<HTMLElement> {
    return this.element.querySelectorAll<HTMLElement>('[data-unit]');
  }

  private get actionButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('[data-act]')!;
  }

  private get modeButtons(): NodeListOf<HTMLElement> {
    return this.element.querySelectorAll<HTMLElement>('[data-mode]');
  }
}
