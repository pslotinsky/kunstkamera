import { html, type TemplateResult } from 'lit-html';

import searchIconUrl from '@/assets/icons/search.webp';
import troopsIconUrl from '@/assets/icons/troops.webp';
import type { FifthUnit } from '@/core/domain/FifthUnit';
import type { SearchReportedEvent } from '@/core/events/SearchReportedEvent';
import type { EventBus } from '@/lib/EventBus';
import { View } from '@/lib/View';
import { getFamilyCrestUrl } from '@/ui/common/art/getFamilyCrestUrl';
import { getFifthUnitPortraitUrl } from '@/ui/common/art/getFifthUnitPortraitUrl';
import { closeOnEscape } from '@/ui/common/closeOnEscape';
import { localization } from '@/ui/common/i18n/i18n';

import { SearchReportDismissedEvent } from './SearchReportDismissedEvent';

import styles from './SearchReport.module.scss';

export interface SearchReportContext {
  readonly events: EventBus;
}

export class SearchReportView extends View<SearchReportContext> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    return html`
      <section class="${styles.root} ${styles.hidden}" role="dialog" data-overlay>
        <div class=${styles.notice}>
          <img class=${styles.crest} data-crest alt="" />
          <div>
            <p class=${styles.eyebrow} data-eyebrow></p>
            <h2 class=${styles.text} data-text></h2>
          </div>
        </div>
        <div class=${styles.body} data-units></div>
        <footer class=${styles.footer}>
          <button
            class=${styles.close}
            type="button"
            @click=${() => this.publish(new SearchReportDismissedEvent())}
          >
            ${localization.text.common.continue}
          </button>
        </footer>
      </section>
    `;
  }

  public showReport(event: SearchReportedEvent): void {
    const { province, units } = event;
    const messages = localization.text.reports.search;
    const { family } = province;

    this.crest.src = family ? getFamilyCrestUrl(family) : searchIconUrl;
    this.eyebrow.textContent = messages.eyebrow(
      localization.province(province),
    );
    this.text.textContent = units.length
      ? messages.stationed
      : messages.noUnits;
    this.units.innerHTML = units.map((unit) => this.renderUnit(unit)).join('');
    this.units.hidden = units.length === 0;
    this.element.classList.remove(styles.hidden!);
    this.closeButton.focus();
  }

  public hide(): void {
    this.element.classList.add(styles.hidden!);
  }

  protected override onMount(): void {
    closeOnEscape({
      isOpen: () => !this.element.classList.contains(styles.hidden!),
      close: () => this.publish(new SearchReportDismissedEvent()),
      signal: this.lifetime.signal,
    });
  }

  private renderUnit(unit: FifthUnit): string {
    return `
      <div class="${styles.unit}">
        <img class="${styles.portrait}" src="${getFifthUnitPortraitUrl(unit)}" alt="" />
        <span class="${styles.name}">${localization.name(unit.name)}</span>
        <span class="${styles.strength}">
          <img class="${styles.strengthIcon}" src="${troopsIconUrl}" alt="${localization.text.reports.search.strength}" />${unit.strength}
        </span>
      </div>
    `;
  }

  private get crest(): HTMLImageElement {
    return this.element.querySelector<HTMLImageElement>('[data-crest]')!;
  }

  private get eyebrow(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-eyebrow]')!;
  }

  private get text(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-text]')!;
  }

  private get units(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-units]')!;
  }

  private get closeButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('button')!;
  }
}
