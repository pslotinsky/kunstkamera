import { html, render, type TemplateResult } from 'lit-html';

import troopsIconUrl from '@/assets/icons/troops.webp';
import type { FifthUnit } from '@/core/domain/FifthUnit';
import { View } from '@/lib/View';
import { getFifthUnitPortraitUrl } from '@/ui/common/art/getFifthUnitPortraitUrl';
import { localization } from '@/ui/common/i18n/i18n';

import { UnitToggledEvent } from './UnitToggledEvent';

import styles from './FifthUnitPicker.module.scss';

export interface FifthUnitPickerContext {
  readonly name: string;
}

export class FifthUnitPickerView extends View<FifthUnitPickerContext> {
  protected readonly rootClass = styles.picker!;

  protected override get rootSelector(): string {
    return `[data-unit-picker="${this.context.name}"]`;
  }

  public get template(): TemplateResult {
    return html`
      <div class=${styles.picker} data-unit-picker=${this.context.name}></div>
    `;
  }

  public showUnits(
    units: readonly FifthUnit[],
    selected: FifthUnit | undefined,
  ): void {
    render(
      units.map((unit) => this.renderUnit(unit, unit === selected)),
      this.element,
    );
  }

  private renderUnit(unit: FifthUnit, isSelected: boolean): TemplateResult {
    const { common } = localization.text;

    return html`
      <button
        class="${styles.unit} ${isSelected ? styles.selected : ''}"
        type="button"
        data-unit=${unit.name}
        aria-pressed=${isSelected}
        @click=${() => this.publish(new UnitToggledEvent(unit.name))}
      >
        <img class=${styles.portrait} src=${getFifthUnitPortraitUrl(unit)} alt="" />
        <span class=${styles.name}>${localization.name(unit.name)}</span>
        <span class=${styles.strength}>
          <img class=${styles.icon} src=${troopsIconUrl} alt=${common.strength} />
          ${this.describeStrength(unit)}
        </span>
      </button>
    `;
  }

  private describeStrength(unit: FifthUnit): string {
    return unit.isSpentAfterBattle
      ? localization.text.common.oneBattle(unit.strength)
      : String(unit.strength);
  }
}
