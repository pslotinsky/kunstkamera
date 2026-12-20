import { html, type TemplateResult } from 'lit-html';

import type { Family } from '@/core/domain/Family';
import type { FifthUnit } from '@/core/domain/FifthUnit';
import type { Gem } from '@/core/domain/Gem';
import type { General, GeneralRank } from '@/core/domain/General';
import { HiredUnit } from '@/core/domain/HiredUnit';
import type { Province } from '@/core/domain/Province';
import { getFifthUnitPortraitUrl } from '@/ui/common/art/getFifthUnitPortraitUrl';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { localization } from '@/ui/common/i18n/i18n';
import { CommandDialogView } from '@/ui/screens/StrategyScreen/ProvinceCommands/CommandDialog/CommandDialogView';

import { FamilyOverviewTabSelectedEvent } from './FamilyOverviewTabSelectedEvent';

import styles from './FamilyOverview.module.scss';

export type FamilyOverviewMode = 'general' | 'land' | 'units' | 'gems';

export interface GeneralRow {
  readonly general: General;
  readonly province: Province;
  readonly rank: GeneralRank;
  readonly kin: boolean;
  readonly fame: number | undefined;
  readonly age: number;
}

export interface FifthUnitRow {
  readonly unit: FifthUnit;
  readonly province: Province | undefined;
}

const TABS: readonly FamilyOverviewMode[] = [
  'general',
  'land',
  'units',
  'gems',
];

export class FamilyOverviewView extends CommandDialogView {
  protected override readonly rootClass = styles.root!;
  protected override readonly isOverlay = true;

  protected override get hiddenClass(): string {
    return styles.hidden!;
  }

  protected renderBody(): TemplateResult {
    const { tabs } = localization.text.reports.family;

    return html`
      <header class=${styles.header}>
        <h2 class=${styles.crest} data-family></h2>
        <div data-tabs>
          <div class=${styles.tabs}>
            ${TABS.map(
              (mode) => html`<button
                class=${styles.tab}
                type="button"
                data-mode=${mode}
                @click=${() => this.publish(new FamilyOverviewTabSelectedEvent(mode))}
              >
                ${tabs[mode]}
              </button>`,
            )}
          </div>
        </div>
        <button
          class=${styles.close}
          type="button"
          @click=${() => this.cancel()}
        >
          ${localization.text.common.close}
        </button>
      </header>
      <div class=${styles.body} data-body></div>
    `;
  }

  public showFamily(family: Family): void {
    this.tabs.hidden = false;
    this.familyName.textContent = localization.name(family.name);
  }

  public showNeutralProvince(province: Province): void {
    this.tabs.hidden = true;
    this.familyName.textContent =
      localization.text.reports.family.neutralProvince(
        localization.name(province.name),
      );
    this.showLand([province]);
  }

  public selectTab(mode: FamilyOverviewMode): void {
    for (const button of this.tabButtons) {
      button.classList.toggle(styles.active!, button.dataset.mode === mode);
    }
  }

  public showGeneral(rows: readonly GeneralRow[]): void {
    const messages = localization.text.reports.family;

    this.body.innerHTML = this.renderTable(
      [
        '',
        messages.intelligence,
        messages.war,
        messages.charisma,
        messages.kin,
        messages.fame,
        messages.province,
      ],
      rows.map((row) => [
        this.renderGeneralCard(row),
        String(row.general.stats.intelligence),
        String(row.general.stats.war),
        String(row.general.stats.charisma),
        row.kin ? messages.yes : '—',
        row.fame === undefined ? '' : String(row.fame),
        localization.province(row.province),
      ]),
    );
  }

  private renderGeneralCard(row: GeneralRow): string {
    const { general } = row;
    const messages = localization.text.reports.family;
    const name = localization.name(general.name);

    return `
      <div class="${styles.card}">
        <img class="${styles.portrait}" src="${getGeneralPortraitUrl(general)}" alt="${name}" />
        <div class="${styles.identity}">
          <span class="${styles.title}">${messages.ranks[row.rank]}</span>
          <span class="${styles.name}">${name}</span>
          <span class="${styles.age}">${messages.age(row.age)}</span>
        </div>
      </div>
    `;
  }

  public showLand(provinces: readonly Province[]): void {
    const messages = localization.text.reports.family;

    this.body.innerHTML = this.renderTable(
      [
        messages.status,
        messages.province,
        messages.governor,
        messages.gold,
        messages.food,
        messages.troops,
        messages.cultivation,
        messages.protection,
        messages.loyalty,
      ],
      provinces.map((province) => [
        messages.statuses[province.isEntrusted ? 'entrusted' : province.status],
        localization.province(province),
        province.governor ? localization.name(province.governor.name) : '—',
        String(province.resources.gold),
        String(province.resources.food),
        String(province.resources.troops),
        String(province.development.cultivation),
        String(province.development.protection),
        String(province.development.loyalty),
      ]),
    );
  }

  public showFifthUnits(rows: readonly FifthUnitRow[], own: boolean): void {
    const messages = localization.text.reports.family;

    if (!own) {
      this.body.innerHTML = `<p class="${styles.empty}">${messages.foreignUnits}</p>`;
    } else if (rows.length > 0) {
      this.body.innerHTML = this.renderTable(
        ['', messages.strength, messages.province],
        rows.map((row) => [
          this.renderUnitCard(
            row.unit,
            row.unit instanceof HiredUnit
              ? messages.categories[row.unit.category]
              : localization.description(row.unit.name),
          ),
          String(row.unit.strength),
          row.province ? localization.province(row.province) : messages.house,
        ]),
      );
    } else {
      this.body.innerHTML = `<p class=${styles.empty}>${messages.noUnits}</p>`;
    }
  }

  public showGems(gems: readonly Gem[]): void {
    const messages = localization.text.reports.family;

    if (gems.length > 0) {
      this.body.innerHTML = this.renderTable(
        ['', messages.strength],
        gems.map((gem) => [
          this.renderUnitCard(gem.guardian, localization.name(gem.gemstone)),
          String(gem.guardian.strength),
        ]),
      );
    } else {
      this.body.innerHTML = `<p class="${styles.empty}">${messages.noGems}</p>`;
    }
  }

  private renderUnitCard(unit: FifthUnit, kind: string): string {
    const name = localization.name(unit.name);

    return `
      <div class="${styles.card}">
        <img class="${styles.unitPortrait}" src="${getFifthUnitPortraitUrl(unit)}" alt="${name}" />
        <div class="${styles.identity}">
          <span class="${styles.title}">${kind}</span>
          <span class="${styles.name}">${name}</span>
        </div>
      </div>
    `;
  }

  private renderTable(
    headers: readonly string[],
    rows: readonly string[][],
  ): string {
    const head = headers.map((header) => `<th>${header}</th>`).join('');
    const body = rows
      .map(
        (cells) =>
          `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`,
      )
      .join('');

    return `<table class="${styles.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  private get familyName(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-family]')!;
  }

  private get tabs(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-tabs]')!;
  }

  private get tabButtons(): NodeListOf<HTMLButtonElement> {
    return this.element.querySelectorAll<HTMLButtonElement>('[data-mode]');
  }

  private get body(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-body]')!;
  }
}
