import { html, nothing, render, type TemplateResult } from 'lit-html';

import type { Army } from '@/core/domain/Army';
import type { Family } from '@/core/domain/Family';
import type { InvasionReport } from '@/core/domain/InvasionReport';
import type { World } from '@/core/domain/World';
import type { EventBus } from '@/lib/EventBus';
import { View } from '@/lib/View';
import { getFamilyCrestUrl } from '@/ui/common/art/getFamilyCrestUrl';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { getPublicAssetUrl } from '@/ui/common/art/getPublicAssetUrl';
import { closeOnEscape } from '@/ui/common/closeOnEscape';
import { localization } from '@/ui/common/i18n/i18n';
import { readMarks } from '@/ui/common/i18n/prose';
import { proseNodes } from '@/ui/common/i18n/proseNodes';
import type { SoundBoard } from '@/ui/common/sound/SoundBoard';

import { BattleReportDismissedEvent } from './BattleReportDismissedEvent';

import styles from './BattleReport.module.scss';

interface Side {
  readonly army: Army;
  readonly family: Family | undefined;
  readonly survivors: number;
  readonly isVictor: boolean;
  readonly isCaptured: boolean;
  readonly hasSurrendered: boolean;
}

export interface BattleReportContext {
  readonly world: World;
  readonly events: EventBus;
  readonly sounds: SoundBoard;
}

export class BattleReportView extends View<BattleReportContext> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    return html`
      <section class="${styles.root} ${styles.hidden}" role="dialog" data-overlay>
        <div class=${styles.field} data-field>
          <h2 class=${styles.title}>
            <span class=${styles.eyebrow}>
              ${localization.text.reports.battle.battleFor}
            </span>
            <strong class=${styles.province} data-province></strong>
          </h2>
          <p class=${styles.war} data-war></p>
          <div class=${styles.sides} data-sides></div>
          <footer class=${styles.footer}>
            <button
              class=${styles.close}
              type="button"
              @click=${() => this.publish(new BattleReportDismissedEvent())}
            >
              ${localization.text.common.close}
            </button>
          </footer>
        </div>
      </section>
    `;
  }

  public showReport(report: InvasionReport): void {
    const scene = getPublicAssetUrl(
      `landscape/${report.target.landscape}-noon.webp`,
    );

    this.field.style.setProperty('--scene', `url(${scene})`);
    this.province.textContent = localization.name(report.target.name);
    this.war.replaceChildren(...proseNodes(readMarks(this.renderWar(report))));
    render(this.renderSides(report), this.sides);
    this.element.classList.remove(styles.hidden!);
    this.closeButton.focus();
  }

  public hide(): void {
    this.element.classList.add(styles.hidden!);
  }

  protected override onMount(): void {
    closeOnEscape({
      isOpen: () => !this.element.classList.contains(styles.hidden!),
      close: () => this.publish(new BattleReportDismissedEvent()),
      signal: this.lifetime.signal,
    });
  }

  private renderWar(report: InvasionReport): string {
    const { source, target, defending } = report;
    const messages = localization.text.reports.battle;
    const house = localization.markedName(source.family?.name ?? '');
    const province = localization.markedName(target.name);

    return defending
      ? messages.attacksHeld(
          house,
          province,
          localization.markedName(defending.name),
        )
      : messages.attacks(house, province);
  }

  private renderSides(report: InvasionReport): TemplateResult {
    const captive = report.captive?.general;
    const attacker: Side = {
      army: report.attacker,
      family: report.source.family,
      survivors: report.attackerSurvivors,
      isVictor: report.isTaken,
      isCaptured: captive?.isEqual(report.attacker.commander) ?? false,
      hasSurrendered: false,
    };
    const defender: Side = {
      army: report.defender,
      family: report.defending,
      survivors: report.defenderSurvivors,
      isVictor: !report.isTaken,
      isCaptured: captive?.isEqual(report.defender.commander) ?? false,
      hasSurrendered: report.isSurrender,
    };

    return html`
      ${this.renderSide(attacker)}
      <span class=${styles.versus} aria-hidden="true">
        ${localization.text.battle.versus}
      </span>
      ${this.renderSide(defender)}
      <hr class=${styles.rule} />
      ${this.renderTroops(attacker)}
      <span class=${styles.troopsLabel}>
        ${localization.text.reports.battle.troops}
      </span>
      ${this.renderTroops(defender)}
    `;
  }

  private renderTroops(side: Side): TemplateResult {
    return html`
      <b class=${styles.troops} data-troops>
        ${side.army.committedTroops}
        <span class=${styles.arrow} aria-hidden="true">→</span>
        <span class=${styles.survivors}>${side.survivors}</span>
      </b>
    `;
  }

  private describeResult(side: Side): string {
    const messages = localization.text.reports.battle;

    if (side.isVictor) {
      return messages.victor;
    }

    if (side.hasSurrendered) {
      return messages.surrendered;
    }

    return messages.defeated;
  }

  private renderSide(side: Side): TemplateResult {
    const { army, family } = side;

    return html`
      <div class="${styles.side} ${side.isVictor ? styles.victor : styles.defeated}">
        ${
          army.remotelyCommanded && family
            ? this.renderHouse(family)
            : this.renderCommander(side)
        }
        <span class=${styles.result}>${this.describeResult(side)}</span>
      </div>
    `;
  }

  private renderCommander(side: Side): TemplateResult {
    const { army, family } = side;
    const messages = localization.text.reports.battle;

    return html`
      <div class=${styles.portrait}>
        <img
          class=${styles.face}
          src=${getGeneralPortraitUrl(army.commander)}
          alt=""
        />
        ${
          side.isCaptured
            ? html`<span class=${styles.captured}>${messages.captured}</span>`
            : nothing
        }
      </div>
      <div class=${styles.leader}>
        ${
          family
            ? html`<img class=${styles.crest} src=${getFamilyCrestUrl(family)} alt="" />`
            : nothing
        }
        <span>${localization.name(army.commander.name)}</span>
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

  private get field(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-field]')!;
  }

  private get province(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-province]')!;
  }

  private get war(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-war]')!;
  }

  private get sides(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-sides]')!;
  }

  private get closeButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('button')!;
  }
}
