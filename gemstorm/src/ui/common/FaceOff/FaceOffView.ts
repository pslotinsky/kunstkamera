import { html, nothing, render, type TemplateResult } from 'lit-html';

import type { Family } from '@/core/domain/Family';
import type { General } from '@/core/domain/General';
import type { Province } from '@/core/domain/Province';
import { View } from '@/lib/View';
import { getFamilyCrestUrl } from '@/ui/common/art/getFamilyCrestUrl';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { getPublicAssetUrl } from '@/ui/common/art/getPublicAssetUrl';
import { localization } from '@/ui/common/i18n/i18n';

import styles from './FaceOff.module.scss';

export type SideTone = 'victor' | 'defeated' | 'neutral';

export interface FaceOffSide {
  readonly commander: General;
  readonly family: Family | undefined;
  readonly showsHouse: boolean;
  readonly caption: string;
  readonly tone: SideTone;
  readonly isCaptured?: boolean | undefined;
}

export interface Tally {
  readonly before: number;
  readonly after?: number | undefined;
}

export interface TallyRow {
  readonly name: string;
  readonly label: string;
  readonly attacker: Tally | undefined;
  readonly defender: Tally | undefined;
}

export interface FaceOff {
  readonly heading: string;
  readonly province: Province;
  readonly attacker: FaceOffSide;
  readonly defender: FaceOffSide;
  readonly rows: readonly TallyRow[];
}

export interface FaceOffContext {
  readonly name: string;
  readonly headingId?: string | undefined;
}

const TONE_CLASSES: Readonly<Record<SideTone, string | undefined>> = {
  victor: styles.victor,
  defeated: styles.defeated,
  neutral: undefined,
};

export class FaceOffView extends View<FaceOffContext> {
  protected readonly rootClass = styles.root!;

  protected override get rootSelector(): string {
    return `[data-face-off="${this.context.name}"]`;
  }

  public get template(): TemplateResult {
    return html`
      <div class=${styles.root} data-face-off=${this.context.name}>
        <h2 id=${this.context.headingId ?? nothing} class=${styles.title}>
          <span class=${styles.eyebrow} data-heading></span>
          <strong class=${styles.province} data-province></strong>
        </h2>
        <div class=${styles.sides} data-sides></div>
      </div>
    `;
  }

  public show(faceOff: FaceOff): void {
    const { heading, province } = faceOff;

    this.element.style.setProperty('--scene', this.getSceneUrl(province));
    this.heading.textContent = heading;
    this.province.textContent = localization.name(province.name);
    render(this.renderSides(faceOff), this.sides);
  }

  private getSceneUrl(province: Province): string {
    return `url(${getPublicAssetUrl(`landscape/${province.landscape}-noon.webp`)})`;
  }

  private renderSides(faceOff: FaceOff): TemplateResult {
    const { attacker, defender, rows } = faceOff;

    return html`
      ${this.renderSide(attacker)}
      <span class=${styles.versus} aria-hidden="true">
        ${localization.text.battle.versus}
      </span>
      ${this.renderSide(defender)}
      <hr class=${styles.rule} />
      ${rows.map((row) => this.renderRow(row))}
    `;
  }

  private renderSide(side: FaceOffSide): TemplateResult {
    const captionClass = side.tone === 'neutral' ? styles.note : styles.outcome;

    return html`
      <div class="${styles.side} ${TONE_CLASSES[side.tone] ?? ''}">
        ${
          side.showsHouse && side.family
            ? this.renderHouse(side.family)
            : this.renderCommander(side)
        }
        <span class=${captionClass}>${side.caption}</span>
      </div>
    `;
  }

  private renderCommander(side: FaceOffSide): TemplateResult {
    const { commander, family } = side;

    return html`
      <div class=${styles.portrait}>
        <img class=${styles.face} src=${getGeneralPortraitUrl(commander)} alt="" />
        ${
          side.isCaptured
            ? html`<span class=${styles.captured}>${localization.text.reports.battle.captured}</span>`
            : nothing
        }
      </div>
      <div class=${styles.leader}>
        ${
          family
            ? html`<img class=${styles.crest} src=${getFamilyCrestUrl(family)} alt="" />`
            : nothing
        }
        <span>${localization.name(commander.name)}</span>
      </div>
    `;
  }

  private renderHouse(family: Family): TemplateResult {
    return html`
      <img class=${styles.emblem} src=${getFamilyCrestUrl(family)} alt="" />
      <div class=${styles.leader}>
        <span>${localization.name(family.name)}</span>
      </div>
    `;
  }

  private renderRow(row: TallyRow): TemplateResult {
    return html`
      ${this.renderTally(row, row.attacker)}
      <span class=${styles.label}>${row.label}</span>
      ${this.renderTally(row, row.defender)}
    `;
  }

  private renderTally(row: TallyRow, tally: Tally | undefined): TemplateResult {
    return tally
      ? this.renderFigures(row, tally)
      : html`<span class=${styles.figure}></span>`;
  }

  private renderFigures(row: TallyRow, tally: Tally): TemplateResult {
    return html`
      <b class=${styles.figure} data-tally=${row.name}>
        ${tally.before}${
          tally.after === undefined
            ? nothing
            : html` <span class=${styles.arrow} aria-hidden="true">→</span> <span class=${styles.after}>${tally.after}</span>`
        }
      </b>
    `;
  }

  private get heading(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-heading]')!;
  }

  private get province(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-province]')!;
  }

  private get sides(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-sides]')!;
  }
}
