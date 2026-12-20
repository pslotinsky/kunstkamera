import { html, type TemplateResult } from 'lit-html';

import type { SaveSlot, SlotNumber } from '@/core/saves/GameSaves';
import { View } from '@/lib/View';
import { isDefined } from '@/lib/value/isDefined';
import { localization } from '@/ui/common/i18n/i18n';
import { OptionsChosenEvent } from '@/ui/common/Options/events/OptionsChosenEvent';

import { MenuBackEvent } from './events/MenuBackEvent';
import { MenuClosedEvent } from './events/MenuClosedEvent';
import { QuitChosenEvent } from './events/QuitChosenEvent';
import { QuitConfirmedEvent } from './events/QuitConfirmedEvent';
import { ReplaceConfirmedEvent } from './events/ReplaceConfirmedEvent';
import { SaveGameChosenEvent } from './events/SaveGameChosenEvent';
import type { GameMenuContext, GameMenuViews } from './types';
import type { UnsavedProgress } from './UnsavedProgress';

import styles from './GameMenu.module.scss';

export type MenuPage = 'choices' | 'slots' | 'replace' | 'confirm';

const SAVED_TOAST_MS = 2600;

type ChoiceFocus = 'resume' | 'save';

export class GameMenuView extends View<GameMenuContext, GameMenuViews> {
  protected readonly rootClass = styles.root!;

  private shown: MenuPage = 'choices';
  private savedToastTimer: ReturnType<typeof setTimeout> | undefined;

  public get template(): TemplateResult {
    const messages = localization.text.reports.menu;
    const { back } = localization.text.common;

    return html`
      <div class=${styles.root}>
        <dialog class=${styles.dialog} aria-labelledby="game-menu-heading"
          @cancel=${(event: Event) => this.handleCancel(event)}
          @close=${() => this.publish(new MenuClosedEvent())}>
          <h2 id="game-menu-heading" class=${styles.heading}>${messages.headings.choices}</h2>
          <nav class=${styles.choices} aria-label=${messages.gameMenu} data-choices data-menu-page="choices">
            <button class=${styles.choice} type="button" data-resume
              @click=${() => this.close()}>
              ${messages.resume}
            </button>
            <button class=${styles.choice} type="button" data-save disabled
              @click=${() => this.publish(new SaveGameChosenEvent())}>
              ${messages.saveGame}
            </button>
            <button class=${styles.choice} type="button"
              @click=${() => this.publish(new OptionsChosenEvent())}>
              ${messages.options}
            </button>
            <button class=${styles.choice} type="button"
              @click=${() => this.publish(new QuitChosenEvent())}>
              ${messages.quitToTitle}
            </button>
          </nav>
          <section class=${styles.hidden} data-menu-page="slots">
            ${this.views.saveSlots.template}
            <footer class=${styles.footer}>
              <button class=${styles.action} type="button" data-back
                @click=${() => this.publish(new MenuBackEvent())}>
                ${back}
              </button>
            </footer>
          </section>
          <section class=${styles.hidden} data-menu-page="replace">
            ${this.views.saveDetails.template}
            <footer class=${styles.footer}>
              <button class=${styles.action} type="button"
                @click=${() => this.publish(new ReplaceConfirmedEvent())}>
                ${messages.replace}
              </button>
              <button class=${styles.action} type="button" data-cancel
                @click=${() => this.publish(new MenuBackEvent())}>
                ${back}
              </button>
            </footer>
          </section>
          <section class=${styles.hidden} data-confirm data-menu-page="confirm">
            <p class=${styles.warning} data-quit-warning></p>
            <footer class=${styles.footer}>
              <button class=${styles.action} type="button"
                @click=${() => this.publish(new QuitConfirmedEvent())}>
                ${messages.quit}
              </button>
              <button class=${styles.action} type="button" data-stay
                @click=${() => this.publish(new MenuBackEvent())}>
                ${back}
              </button>
            </footer>
          </section>
          <p class=${styles.message} role="status" data-save-message></p>
        </dialog>
        <p class=${styles.toast} role="status" data-save-toast></p>
        ${this.views.options.template}
      </div>
    `;
  }

  public get isOpen(): boolean {
    return this.dialog.open;
  }

  public get page(): MenuPage {
    return this.shown;
  }

  public open(saveBlocked: boolean): void {
    this.button('[data-save]').disabled = saveBlocked;
    this.dialog.showModal();
    this.showChoices('resume');
  }

  public close(): void {
    this.dialog.close();
  }

  public showChoices(focus: ChoiceFocus): void {
    this.showPage('choices', `[data-${focus}]`);
  }

  public askToConfirm(progress: UnsavedProgress): void {
    this.find('[data-quit-warning]').textContent = this.describeLoss(progress);
    this.showPage('confirm', '[data-stay]');
  }

  public showSlots(slots: readonly SaveSlot[], focused?: SlotNumber): void {
    this.views.saveSlots.show(slots);
    this.showPage('slots');

    if (!this.views.saveSlots.focus(focused)) {
      this.button('[data-back]').focus();
    }
  }

  public askToReplace(slot: SaveSlot): void {
    this.views.saveDetails.show(slot);
    this.showPage('replace', '[data-cancel]');
  }

  public finishSave(slot: SlotNumber): void {
    this.close();
    this.showToast(localization.text.reports.menu.saved(slot));
  }

  protected override onUnmount(): void {
    clearTimeout(this.savedToastTimer);
  }

  private showToast(message: string): void {
    const toast = this.find('[data-save-toast]');

    clearTimeout(this.savedToastTimer);
    toast.textContent = message;
    this.restartAnimation(toast);
    this.savedToastTimer = setTimeout(() => this.hideToast(), SAVED_TOAST_MS);
  }

  private restartAnimation(toast: HTMLElement): void {
    toast.classList.remove(styles.shown!);
    void toast.offsetWidth;
    toast.classList.add(styles.shown!);
  }

  private hideToast(): void {
    const toast = this.find('[data-save-toast]');

    toast.classList.remove(styles.shown!);
    toast.textContent = '';
  }

  public showSaveMessage(message: string): void {
    this.find('[data-save-message]').textContent = message;
  }

  private describeLoss({ turns, hasChanges }: UnsavedProgress): string {
    const messages = localization.text.reports.menu;
    const changes = hasChanges
      ? messages.unsavedChanges
      : messages.nothingUnsaved;

    return turns > 0 ? messages.unsavedTurns(turns) : changes;
  }

  private showPage(page: MenuPage, focus?: string): void {
    const sections =
      this.element.querySelectorAll<HTMLElement>('[data-menu-page]');

    this.shown = page;
    this.find('#game-menu-heading').textContent =
      localization.text.reports.menu.headings[page];

    for (const section of sections) {
      section.classList.toggle(
        styles.hidden!,
        section.dataset.menuPage !== page,
      );
    }

    this.showSaveMessage('');

    if (isDefined(focus)) {
      this.button(focus).focus();
    }
  }

  private handleCancel(event: Event): void {
    if (this.shown !== 'choices') {
      event.preventDefault();
      this.publish(new MenuBackEvent());
    }
  }

  private button(selector: string): HTMLButtonElement {
    return this.element.querySelector<HTMLButtonElement>(selector)!;
  }

  private find(selector: string): HTMLElement {
    return this.element.querySelector<HTMLElement>(selector)!;
  }

  private get dialog(): HTMLDialogElement {
    return this.element.querySelector<HTMLDialogElement>(`.${styles.dialog}`)!;
  }
}
