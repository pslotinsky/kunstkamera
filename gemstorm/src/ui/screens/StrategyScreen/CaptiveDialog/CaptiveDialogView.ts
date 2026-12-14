import { html, type TemplateResult } from 'lit-html';

import type { Captive } from '@/core/domain/Captive';
import type { Disposal } from '@/core/domain/Captivity';
import type { Ransom, RansomCurrency } from '@/core/domain/Ransom';
import type { World } from '@/core/domain/World';
import type { CaptiveJudgedEvent } from '@/core/events/CaptiveJudgedEvent';
import type { EventBus } from '@/lib/EventBus';
import { View } from '@/lib/View';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { closeOnEscape } from '@/ui/common/closeOnEscape';
import { localization } from '@/ui/common/i18n/i18n';

import { CaptiveDismissedEvent } from './CaptiveDismissedEvent';
import { DisposalChosenEvent } from './DisposalChosenEvent';
import { RansomAnsweredEvent } from './RansomAnsweredEvent';
import { RansomCurrencyChosenEvent } from './RansomCurrencyChosenEvent';

import styles from './CaptiveDialog.module.scss';

type CaptiveOutcome = CaptiveJudgedEvent['outcome'];

const DISPOSALS: readonly Disposal[] = ['recruit', 'release', 'banish'];

export interface CaptiveDialogContext {
  readonly world: World;
  readonly events: EventBus;
}

export class CaptiveDialogView extends View<CaptiveDialogContext> {
  protected readonly rootClass = styles.root!;

  private isReporting = false;

  public get template(): TemplateResult {
    return html`
      <section class="${styles.root} ${styles.hidden}" data-overlay
        role="dialog" aria-modal="true" aria-labelledby="captive-heading">
        <h2 id="captive-heading" class=${styles.title} data-title></h2>
        <img class=${styles.portrait} data-portrait alt="" />
        <p class=${styles.captive} data-captive></p>
        <div class=${styles.choices} data-choices></div>
      </section>
    `;
  }

  public showDisposals(
    captive: Captive,
    canRecruit: boolean,
    title = localization.text.reports.captive.yourPrisoner(
      localization.name(captive.general.name),
    ),
  ): void {
    const { disposals } = localization.text.reports.captive;

    this.show(captive, title);
    this.choices.replaceChildren(
      ...DISPOSALS.map((kind) => {
        const choice = this.renderChoice(disposals[kind], () =>
          this.publish(new DisposalChosenEvent(kind)),
        );

        choice.disabled = kind === 'recruit' && !canRecruit;

        return choice;
      }),
    );
    this.focusFirstChoice();
  }

  public showRansomDemand(captive: Captive, ransom: Ransom): void {
    const messages = localization.text.reports.captive;

    this.show(
      captive,
      messages.chooseRansom(localization.name(captive.general.name)),
    );
    const gold = this.renderChoice(messages.demand.gold(ransom.gold), () =>
      this.publish(new RansomCurrencyChosenEvent('gold')),
    );
    const food = this.renderChoice(messages.demand.food(ransom.food), () =>
      this.publish(new RansomCurrencyChosenEvent('food')),
    );

    this.choices.replaceChildren(gold, food);
    this.focusFirstChoice();
  }

  public showRansomAnswer(
    captive: Captive,
    currency: RansomCurrency,
    amount: number,
    canPay: boolean,
  ): void {
    const messages = localization.text.reports.captive;

    this.show(
      captive,
      messages.demands[currency](
        localization.name(captive.captor.name),
        amount,
      ),
    );
    const pay = this.renderChoice(messages.pay[currency](amount), () =>
      this.publish(new RansomAnsweredEvent(true)),
    );
    const decline = this.renderChoice(messages.refuse, () =>
      this.publish(new RansomAnsweredEvent(false)),
    );

    pay.disabled = !canPay;
    this.choices.replaceChildren(pay, decline);
    this.focusFirstChoice();
  }

  public showOutcome(captive: Captive, outcome: CaptiveOutcome): void {
    const describe = localization.text.reports.captive.outcome[outcome];

    this.show(captive, describe(localization.name(captive.general.name)));
    this.choices.replaceChildren(
      this.renderChoice(localization.text.common.close, () =>
        this.publish(new CaptiveDismissedEvent()),
      ),
    );
    this.isReporting = true;
    this.focusFirstChoice();
  }

  private show(captive: Captive, title: string): void {
    const { war, charisma } = captive.general.stats;

    this.isReporting = false;
    this.title.textContent = title;
    this.captive.textContent = localization.text.reports.captive.info(
      localization.name(captive.general.name),
      localization.name(captive.house.name),
      war,
      charisma,
    );
    this.portrait.src = getGeneralPortraitUrl(captive.general);
    this.element.classList.remove(styles.hidden!);
  }

  public hide(): void {
    this.isReporting = false;
    this.element.classList.add(styles.hidden!);
  }

  protected override onMount(): void {
    closeOnEscape({
      isOpen: () => this.isReporting,
      close: () => this.publish(new CaptiveDismissedEvent()),
      signal: this.lifetime.signal,
    });
  }

  private focusFirstChoice(): void {
    this.choices
      .querySelector<HTMLButtonElement>('button:not(:disabled)')
      ?.focus();
  }

  private get portrait(): HTMLImageElement {
    return this.element.querySelector<HTMLImageElement>('[data-portrait]')!;
  }

  private renderChoice(label: string, chosen: () => void): HTMLButtonElement {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = styles.choice!;
    button.dataset.choice = label;
    button.textContent = label;
    button.addEventListener('click', chosen);

    return button;
  }

  private get title(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-title]')!;
  }

  private get captive(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-captive]')!;
  }

  private get choices(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-choices]')!;
  }
}
