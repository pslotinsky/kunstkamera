import { html, render, type TemplateResult } from 'lit-html';

import foodIconUrl from '@/assets/icons/food.webp';
import goldIconUrl from '@/assets/icons/gold.webp';
import type { Captive } from '@/core/domain/Captive';
import type { Disposal, RecruitObstacle } from '@/core/domain/Captivity';
import type { Ransom, RansomCurrency } from '@/core/domain/Ransom';
import type { World } from '@/core/domain/World';
import type { CaptiveJudgedEvent } from '@/core/events/CaptiveJudgedEvent';
import type { EventBus } from '@/lib/EventBus';
import { View } from '@/lib/View';
import { getFamilyCrestUrl } from '@/ui/common/art/getFamilyCrestUrl';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { closeOnEscape } from '@/ui/common/closeOnEscape';
import { localization } from '@/ui/common/i18n/i18n';

import { CaptiveDismissedEvent } from './CaptiveDismissedEvent';
import { DisposalChosenEvent } from './DisposalChosenEvent';
import { RansomAnsweredEvent } from './RansomAnsweredEvent';
import { RansomCurrencyChosenEvent } from './RansomCurrencyChosenEvent';
import { RansomWaivedEvent } from './RansomWaivedEvent';

import styles from './CaptiveDialog.module.scss';

type CaptiveOutcome = CaptiveJudgedEvent['outcome'];

const CURRENCIES: readonly RansomCurrency[] = ['gold', 'food'];

const CURRENCY_ICONS: Readonly<Record<RansomCurrency, string>> = {
  gold: goldIconUrl,
  food: foodIconUrl,
};

export interface RecruitCheck {
  readonly obstacle: RecruitObstacle | undefined;
  readonly requiredFame: number;
}

interface DisposalChoice {
  readonly disposal: Disposal;
  readonly effect: string;
  readonly isBlocked: boolean;
}

export interface CaptiveDialogContext {
  readonly world: World;
  readonly events: EventBus;
}

export class CaptiveDialogView extends View<CaptiveDialogContext> {
  protected readonly rootClass = styles.root!;

  private isReporting = false;

  private currency: RansomCurrency = 'gold';

  public get template(): TemplateResult {
    return html`
      <section class="${styles.root} ${styles.hidden}" data-overlay
        role="dialog" aria-modal="true" aria-labelledby="captive-heading">
        <h2 id="captive-heading" class=${styles.title} data-title></h2>
        <div class=${styles.prisoner}>
          <img class=${styles.portrait} data-portrait alt="" />
          <div class=${styles.about} data-about></div>
        </div>
        <div class=${styles.body} data-body></div>
      </section>
    `;
  }

  public showDisposals(
    captive: Captive,
    recruit: RecruitCheck,
    title = localization.text.reports.captive.yourPrisoner(
      localization.name(captive.general.name),
    ),
  ): void {
    this.show(captive, title, this.renderIdentity(captive));
    render(
      html`
        <div class=${styles.choices}>
          ${this.describeDisposals(captive, recruit).map((choice) =>
            this.renderDisposal(choice),
          )}
        </div>
      `,
      this.body,
    );
    this.focusFirstChoice();
  }

  public showRansomDemand(captive: Captive, ransom: Ransom): void {
    const messages = localization.text.reports.captive;

    this.currency = 'gold';
    this.show(
      captive,
      messages.ransomFor(localization.name(captive.general.name)),
      html`<p class=${styles.note}>
        ${messages.willPay(localization.name(captive.house.name))}
      </p>`,
    );
    this.showPrices(captive, ransom);
    this.focusFirstChoice();
  }

  public showRansomAnswer(
    captive: Captive,
    currency: RansomCurrency,
    amount: number,
    canPay: boolean,
  ): void {
    const messages = localization.text.reports.captive;
    const home = captive.house.homeProvince;

    this.show(
      captive,
      messages.demands[currency](
        localization.name(captive.captor.name),
        amount,
      ),
      this.renderIdentity(captive),
    );
    render(
      html`
        <p class=${styles.note}>
          ${messages.paidFrom[currency](
            localization.name(home.name),
            home.resources[currency],
          )}
        </p>
        <footer class=${styles.footer}>
          ${this.renderAction(
            messages.pay[currency](amount),
            () => this.publish(new RansomAnsweredEvent(true)),
            !canPay,
          )}
          ${this.renderAction(messages.refuse, () =>
            this.publish(new RansomAnsweredEvent(false)),
          )}
        </footer>
      `,
      this.body,
    );
    this.focusFirstChoice();
  }

  public showOutcome(captive: Captive, outcome: CaptiveOutcome): void {
    const describe = localization.text.reports.captive.outcome[outcome];

    this.show(
      captive,
      describe(localization.name(captive.general.name)),
      this.renderIdentity(captive),
    );
    render(
      html`
        <footer class=${styles.footer}>
          ${this.renderAction(localization.text.common.close, () =>
            this.publish(new CaptiveDismissedEvent()),
          )}
        </footer>
      `,
      this.body,
    );
    this.isReporting = true;
    this.focusFirstChoice();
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

  private show(captive: Captive, title: string, about: TemplateResult): void {
    this.isReporting = false;
    this.title.textContent = title;
    this.portrait.src = getGeneralPortraitUrl(captive.general);
    render(about, this.about);
    this.element.classList.remove(styles.hidden!);
  }

  private describeDisposals(
    captive: Captive,
    recruit: RecruitCheck,
  ): readonly DisposalChoice[] {
    const { effects, obstacles } = localization.text.reports.captive;
    const house = localization.name(captive.house.name);
    const captor = captive.captor;
    const blockers: Readonly<Record<RecruitObstacle, string>> = {
      fame: obstacles.fame(
        recruit.requiredFame,
        localization.name(captor.name),
        captor.fame,
      ),
      ruler: obstacles.ruler,
    };
    const joins = captive.isRuler
      ? effects.recruitRuler(house)
      : effects.recruit;

    return [
      {
        disposal: 'recruit',
        effect: recruit.obstacle ? blockers[recruit.obstacle] : joins,
        isBlocked: recruit.obstacle !== undefined,
      },
      { disposal: 'release', effect: effects.release(house), isBlocked: false },
      { disposal: 'banish', effect: effects.banish, isBlocked: false },
    ];
  }

  private renderIdentity(captive: Captive): TemplateResult {
    const labels = localization.text.reports.family;
    const { war, charisma } = captive.general.stats;

    return html`
      <div class=${styles.house}>
        <img class=${styles.crest} src=${getFamilyCrestUrl(captive.house)} alt="" />
        <span>${localization.name(captive.house.name)}</span>
      </div>
      <div class=${styles.stats}>
        <span>${labels.war} <b>${war}</b></span>
        <span>${labels.charisma} <b>${charisma}</b></span>
      </div>
    `;
  }

  private renderDisposal(choice: DisposalChoice): TemplateResult {
    const name = localization.text.reports.captive.disposals[choice.disposal];

    return html`
      <button
        class="${styles.choice} ${choice.isBlocked ? styles.blocked : ''}"
        type="button"
        data-choice=${name}
        ?disabled=${choice.isBlocked}
        @click=${() => this.publish(new DisposalChosenEvent(choice.disposal))}
      >
        <b class=${styles.choiceName}>${name}</b>
        <small class=${styles.effect}>${choice.effect}</small>
      </button>
    `;
  }

  private showPrices(captive: Captive, ransom: Ransom): void {
    const messages = localization.text.reports.captive;

    render(
      html`
        <div class=${styles.prices}>
          ${CURRENCIES.map((currency) =>
            this.renderPrice(captive, ransom, currency),
          )}
        </div>
        <footer class=${styles.footer}>
          ${this.renderAction(messages.demand, () =>
            this.publish(new RansomCurrencyChosenEvent(this.currency)),
          )}
          ${this.renderAction(messages.keep, () =>
            this.publish(new RansomWaivedEvent()),
          )}
        </footer>
      `,
      this.body,
    );
  }

  private renderPrice(
    captive: Captive,
    ransom: Ransom,
    currency: RansomCurrency,
  ): TemplateResult {
    const messages = localization.text.reports.captive;
    const isChosen = currency === this.currency;

    return html`
      <button
        class="${styles.price} ${isChosen ? styles.chosen : ''}"
        type="button"
        data-currency=${currency}
        aria-pressed=${isChosen ? 'true' : 'false'}
        @click=${() => this.chooseCurrency(captive, ransom, currency)}
      >
        <span class=${styles.amount}>
          <img class=${styles.icon} src=${CURRENCY_ICONS[currency]} alt="" />
          ${messages.amounts[currency](ransom[currency])}
        </span>
        <span class=${styles.stock}>
          ${messages.youHave(captive.battlefield.resources[currency])}
        </span>
      </button>
    `;
  }

  private chooseCurrency(
    captive: Captive,
    ransom: Ransom,
    currency: RansomCurrency,
  ): void {
    this.currency = currency;
    this.showPrices(captive, ransom);
  }

  private renderAction(
    label: string,
    chosen: () => void,
    isDisabled = false,
  ): TemplateResult {
    return html`
      <button
        class=${styles.action}
        type="button"
        data-choice=${label}
        ?disabled=${isDisabled}
        @click=${chosen}
      >
        ${label}
      </button>
    `;
  }

  private focusFirstChoice(): void {
    this.body
      .querySelector<HTMLButtonElement>('button:not(:disabled)')
      ?.focus();
  }

  private get title(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-title]')!;
  }

  private get portrait(): HTMLImageElement {
    return this.element.querySelector<HTMLImageElement>('[data-portrait]')!;
  }

  private get about(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-about]')!;
  }

  private get body(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-body]')!;
  }
}
