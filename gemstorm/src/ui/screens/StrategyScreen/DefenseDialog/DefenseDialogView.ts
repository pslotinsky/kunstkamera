import { html, type TemplateResult } from 'lit-html';

import type { DefenderAnswer } from '@/core/domain/DefensePolicy';
import type { Invasion } from '@/core/domain/Invasion';
import type { World } from '@/core/domain/World';
import type { ChildrenViews } from '@/lib/Control';
import type { EventBus } from '@/lib/EventBus';
import { View } from '@/lib/View';
import { closeOnEscape } from '@/ui/common/closeOnEscape';
import type { DropdownControl } from '@/ui/common/Dropdown/DropdownControl';
import { localization } from '@/ui/common/i18n/i18n';

import { AnswerChosenEvent } from './AnswerChosenEvent';
import { RefugeCancelledEvent } from './RefugeCancelledEvent';
import { RefugeConfirmedEvent } from './RefugeConfirmedEvent';

import styles from './DefenseDialog.module.scss';

const ANSWERS: readonly DefenderAnswer[] = ['fight', 'retreat', 'surrender'];

export interface DefenseDialogContext {
  readonly world: World;
  readonly events: EventBus;
}

export type DefenseDialogControls = {
  readonly unit: DropdownControl;
  readonly refuge: DropdownControl;
};

export type DefenseDialogViews = ChildrenViews<DefenseDialogControls>;

export class DefenseDialogView extends View<
  DefenseDialogContext,
  DefenseDialogViews
> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    const messages = localization.text.reports.defense;

    return html`
      <section class="${styles.root} ${styles.hidden}" data-overlay
        role="dialog" aria-modal="true" aria-labelledby="defense-heading">
        <h2 id="defense-heading" class=${styles.title} data-title></h2>
        <p class=${styles.line} data-attacker></p>
        <p class=${styles.line} data-garrison></p>
        <div class=${styles.part} data-answering>
          <label class=${styles.field}>
            <span class=${styles.label}>${messages.fifthUnit}</span>
            <span class=${styles.picker}>${this.views.unit.template}</span>
          </label>
          <div class=${styles.answers}>
            ${ANSWERS.map(
              (answer) => html`
                <button
                  class=${styles.answer}
                  type="button"
                  data-answer=${answer}
                  @click=${() => this.publish(new AnswerChosenEvent(answer))}
                >
                  ${messages[answer]}
                </button>
              `,
            )}
          </div>
        </div>
        <div class="${styles.part} ${styles.hidden}" data-fleeing>
          <label class=${styles.field}>
            <span class=${styles.label}>${messages.fleeTo}</span>
            <span class=${styles.picker}>${this.views.refuge.template}</span>
          </label>
          <div class=${styles.answers}>
            <button
              class=${styles.answer}
              type="button"
              data-back
              @click=${() => this.publish(new RefugeCancelledEvent())}
            >
              ${localization.text.common.back}
            </button>
            <button
              class=${styles.answer}
              type="button"
              data-flee
              @click=${() => this.publish(new RefugeConfirmedEvent())}
            >
              ${messages.flee}
            </button>
          </div>
        </div>
      </section>
    `;
  }

  public askForAnswer(invasion: Invasion): void {
    const { attacker, source, target } = invasion;
    const { troops, food } = target.resources;
    const messages = localization.text.reports.defense;
    const house = source.family ? localization.name(source.family.name) : '';
    const province = localization.name(target.name);

    this.title.textContent = messages.attacked(province);
    this.attacker.textContent = messages.marches(
      localization.name(attacker.commander.name),
      house,
      localization.name(source.name),
      attacker.troops,
    );
    this.garrison.textContent = messages.garrison(province, troops, food);

    for (const button of this.answerButtons) {
      const answer = button.dataset.answer as DefenderAnswer;

      button.disabled = !invasion.answers.includes(answer);
    }

    this.showPart('answering');
    this.element.classList.remove(styles.hidden!);
    this.answerButtons.find((button) => !button.disabled)?.focus();
  }

  public askForRefuge(): void {
    this.showPart('fleeing');
    this.fleeing.querySelector<HTMLButtonElement>('[data-back]')!.focus();
  }

  protected override onMount(): void {
    closeOnEscape({
      isOpen: () => this.isAskingForRefuge,
      close: () => this.publish(new RefugeCancelledEvent()),
      signal: this.lifetime.signal,
    });
  }

  public hide(): void {
    this.element.classList.add(styles.hidden!);
  }

  private showPart(part: 'answering' | 'fleeing'): void {
    this.answering.classList.toggle(styles.hidden!, part !== 'answering');
    this.fleeing.classList.toggle(styles.hidden!, part !== 'fleeing');
  }

  private get isAskingForRefuge(): boolean {
    return (
      !this.element.classList.contains(styles.hidden!) &&
      !this.fleeing.classList.contains(styles.hidden!)
    );
  }

  private get title(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-title]')!;
  }

  private get attacker(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-attacker]')!;
  }

  private get garrison(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-garrison]')!;
  }

  private get answering(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-answering]')!;
  }

  private get fleeing(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-fleeing]')!;
  }

  private get answerButtons(): readonly HTMLButtonElement[] {
    return [
      ...this.element.querySelectorAll<HTMLButtonElement>('[data-answer]'),
    ];
  }
}
