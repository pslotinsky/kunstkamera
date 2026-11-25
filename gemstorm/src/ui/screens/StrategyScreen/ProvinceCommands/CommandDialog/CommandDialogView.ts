import { html, type TemplateResult } from 'lit-html';

import { View, type ViewRecord } from '@/lib/View';
import { closeOnEscape } from '@/ui/common/closeOnEscape';

import { CancelClickedEvent } from './CancelClickedEvent';
import { ConfirmClickedEvent } from './ConfirmClickedEvent';

import styles from './CommandDialog.module.scss';

export interface CommandDialogContext {
  readonly name: string;
}

export type AnyCommandDialogView = CommandDialogView<
  CommandDialogContext,
  ViewRecord
>;

export abstract class CommandDialogView<
  Context extends CommandDialogContext = CommandDialogContext,
  Views extends ViewRecord = Record<string, never>,
> extends View<Context, Views> {
  protected readonly rootClass = styles.root!;
  protected readonly isOverlay: boolean = false;

  public show(): void {
    this.element.classList.remove(this.hiddenClass);
  }

  public hide(): void {
    this.element.classList.add(this.hiddenClass);
  }

  public get template(): TemplateResult {
    return html`
      <div
        class="${this.rootClass} ${this.hiddenClass}"
        role="dialog"
        data-dialog=${this.context.name}
        ?data-overlay=${this.isOverlay}
      >
        ${this.renderBody()}
      </div>
    `;
  }

  protected get hiddenClass(): string {
    return styles.hidden!;
  }

  protected override get rootSelector(): string {
    return `[data-dialog="${this.context.name}"]`;
  }

  protected abstract renderBody(): TemplateResult;

  protected override onMount(): void {
    closeOnEscape({
      isOpen: () => !this.element.classList.contains(this.hiddenClass),
      close: () => this.cancel(),
      signal: this.lifetime.signal,
    });
  }

  protected confirm(): void {
    this.publish(new ConfirmClickedEvent());
  }

  protected cancel(): void {
    this.publish(new CancelClickedEvent());
  }
}
