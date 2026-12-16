import { html, nothing, render, type TemplateResult } from 'lit-html';

import type { General } from '@/core/domain/General';
import { View } from '@/lib/View';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { localization } from '@/ui/common/i18n/i18n';

import { GeneralToggledEvent } from './GeneralToggledEvent';

import styles from './GeneralPicker.module.scss';

export interface GeneralStat {
  readonly label: string;
  readonly value: number;
  readonly isShort?: boolean | undefined;
}

export interface GeneralChange {
  readonly before: number;
  readonly after: number;
}

export interface GeneralChoice {
  readonly general: General;
  readonly caption: string;
  readonly change?: GeneralChange | undefined;
  readonly stats?: readonly GeneralStat[] | undefined;
}

export interface GeneralPickerContext {
  readonly name: string;
}

export class GeneralPickerView extends View<GeneralPickerContext> {
  protected readonly rootClass = styles.picker!;

  protected override get rootSelector(): string {
    return `[data-general-picker="${this.context.name}"]`;
  }

  public get template(): TemplateResult {
    return html`
      <div class=${styles.picker} data-general-picker=${this.context.name}></div>
    `;
  }

  public showChoices(
    choices: readonly GeneralChoice[],
    selected: General | undefined,
  ): void {
    const labels = choices[0]?.stats?.map((stat) => stat.label) ?? [];

    this.layOutColumns(labels.length);
    render(
      [
        this.renderHeading(labels),
        ...choices.map((choice) =>
          this.renderChoice(choice, selected?.isEqual(choice.general) ?? false),
        ),
      ],
      this.element,
    );
    this.revealSelected();
  }

  private layOutColumns(count: number): void {
    this.element.classList.toggle(styles.tabular!, count > 0);
    this.element.style.setProperty('--columns', String(Math.max(count, 1)));
  }

  private revealSelected(): void {
    this.element
      .querySelector('[aria-pressed="true"]')
      ?.scrollIntoView?.({ block: 'nearest' });
  }

  private renderHeading(
    labels: readonly string[],
  ): TemplateResult | typeof nothing {
    return labels.length > 0 ? this.renderColumns(labels) : nothing;
  }

  private renderColumns(labels: readonly string[]): TemplateResult {
    return html`
      <div class=${styles.heading} aria-hidden="true">
        <span class=${styles.spacer}></span>
        <span></span>
        ${labels.map((label) => html`<span class=${styles.column}>${label}</span>`)}
      </div>
    `;
  }

  private renderChoice(
    choice: GeneralChoice,
    isSelected: boolean,
  ): TemplateResult {
    const { general } = choice;

    return html`
      <button
        class="${styles.general} ${isSelected ? styles.selected : ''}"
        type="button"
        data-general=${general.name}
        aria-pressed=${isSelected}
        @click=${() => this.publish(new GeneralToggledEvent(general.name))}
      >
        <img class=${styles.portrait} src=${getGeneralPortraitUrl(general)} alt="" />
        <span class=${styles.name}>${localization.name(general.name)}</span>
        ${this.renderFigures(choice)}
        <span class=${styles.caption}>${choice.caption}</span>
      </button>
    `;
  }

  private renderFigures(
    choice: GeneralChoice,
  ): TemplateResult | typeof nothing {
    const { change, stats } = choice;

    return stats
      ? html`${stats.map((stat) => this.renderStat(stat))}`
      : this.renderChangeFigure(change);
  }

  private renderStat(stat: GeneralStat): TemplateResult {
    return html`
      <span
        class="${styles.figure} ${stat.isShort ? styles.short : ''}"
        title=${stat.label}
      >
        ${stat.value}
      </span>
    `;
  }

  private renderChangeFigure(
    change: GeneralChange | undefined,
  ): TemplateResult | typeof nothing {
    return change
      ? html`<span class=${styles.figure}>${change.before}<span class=${styles.arrow} aria-hidden="true">→</span><span class=${this.toneOf(change)}>${change.after}</span></span>`
      : nothing;
  }

  private toneOf(change: GeneralChange): string {
    const { before, after } = change;

    return after > before ? styles.gain! : after < before ? styles.loss! : '';
  }
}
