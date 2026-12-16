import { html, type TemplateResult } from 'lit-html';

import type { InvasionReport } from '@/core/domain/InvasionReport';
import type { World } from '@/core/domain/World';
import type { ChildrenViews } from '@/lib/Control';
import type { EventBus } from '@/lib/EventBus';
import { View } from '@/lib/View';
import { closeOnEscape } from '@/ui/common/closeOnEscape';
import type { FaceOffControl } from '@/ui/common/FaceOff/FaceOffControl';
import { localization } from '@/ui/common/i18n/i18n';
import { readMarks } from '@/ui/common/i18n/prose';
import { proseNodes } from '@/ui/common/i18n/proseNodes';
import type { SoundBoard } from '@/ui/common/sound/SoundBoard';

import { BattleReportDismissedEvent } from './BattleReportDismissedEvent';

import styles from './BattleReport.module.scss';

export interface BattleReportContext {
  readonly world: World;
  readonly events: EventBus;
  readonly sounds: SoundBoard;
}

export type BattleReportControls = {
  readonly faceOff: FaceOffControl;
};

export type BattleReportViews = ChildrenViews<BattleReportControls>;

export class BattleReportView extends View<
  BattleReportContext,
  BattleReportViews
> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    return html`
      <section class="${styles.root} ${styles.hidden}" role="dialog" data-overlay>
        <p class=${styles.war} data-war></p>
        ${this.views.faceOff.template}
        <footer class=${styles.footer}>
          <button
            class=${styles.close}
            type="button"
            @click=${() => this.publish(new BattleReportDismissedEvent())}
          >
            ${localization.text.common.close}
          </button>
        </footer>
      </section>
    `;
  }

  public showReport(report: InvasionReport): void {
    this.war.replaceChildren(...proseNodes(readMarks(this.renderWar(report))));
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

  private get war(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-war]')!;
  }

  private get closeButton(): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>('footer button')!;
  }
}
