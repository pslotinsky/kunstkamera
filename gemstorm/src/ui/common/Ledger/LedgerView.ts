import { html, nothing, render, type TemplateResult } from 'lit-html';

import foodIconUrl from '@/assets/icons/food.webp';
import goldIconUrl from '@/assets/icons/gold.webp';
import troopsIconUrl from '@/assets/icons/troops.webp';
import { View } from '@/lib/View';

import styles from './Ledger.module.scss';

export type LedgerIcon = 'gold' | 'food' | 'troops';

export interface LedgerValue {
  readonly amount: number;
  readonly after?: number | undefined;
  readonly isGain?: boolean | undefined;
  readonly note?: string | undefined;
}

export interface LedgerRow {
  readonly label: string;
  readonly icon?: LedgerIcon | undefined;
  readonly values: readonly LedgerValue[];
}

export interface LedgerContext {
  readonly name: string;
}

const ICON_URLS: Readonly<Record<LedgerIcon, string>> = {
  gold: goldIconUrl,
  food: foodIconUrl,
  troops: troopsIconUrl,
};

export class LedgerView extends View<LedgerContext> {
  protected readonly rootClass = styles.ledger!;
  private isPending = false;

  protected override get rootSelector(): string {
    return `[data-ledger="${this.context.name}"]`;
  }

  public get template(): TemplateResult {
    return html`
      <div class=${styles.ledger} data-ledger=${this.context.name}></div>
    `;
  }

  public showRows(
    rows: readonly LedgerRow[],
    headings: readonly string[],
    isPending: boolean,
  ): void {
    this.element.classList.toggle(styles.columns!, headings.length > 1);
    this.isPending = isPending;
    render(
      rows.length > 0
        ? html`
            ${this.renderHeadings(headings)}
            ${rows.map((row) => this.renderRow(row))}
          `
        : nothing,
      this.element,
    );
  }

  private renderHeadings(
    headings: readonly string[],
  ): TemplateResult | typeof nothing {
    return headings.length > 0
      ? html`<span></span>${headings.map(
          (heading) => html`<span class=${styles.heading}>${heading}</span>`,
        )}`
      : nothing;
  }

  private renderRow(row: LedgerRow): TemplateResult {
    const icon = row.icon
      ? html`<img class=${styles.icon} src=${ICON_URLS[row.icon]} alt="" />`
      : nothing;
    const isTable = row.values.length > 1;

    return html`
      <span class=${styles.label}>${isTable ? icon : nothing}${row.label}</span>
      ${row.values.map(
        (value) => html`
          <span class=${styles.value}>
            ${isTable ? nothing : icon}${
              this.isPending ? this.renderPending() : this.renderValue(value)
            }
          </span>
        `,
      )}
    `;
  }

  private renderPending(): TemplateResult {
    return html`<span class=${styles.muted}>—</span>`;
  }

  private renderValue(value: LedgerValue): TemplateResult {
    const note =
      value.note === undefined
        ? nothing
        : html` <span class=${styles.muted}>${value.note}</span>`;

    return html`${this.renderFigure(value)}${note}`;
  }

  private renderFigure(value: LedgerValue): TemplateResult {
    const { amount, after } = value;

    return after === undefined
      ? html`<span class=${value.isGain ? styles.gain : ''}>${amount}</span>`
      : html`${amount}<span class=${styles.arrow} aria-hidden="true">→</span><span class=${this.toneOf(amount, after)}>${after}</span>`;
  }

  private toneOf(before: number, after: number): string {
    return after > before ? styles.gain! : after < before ? styles.loss! : '';
  }
}
