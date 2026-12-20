import { html, nothing, render, type TemplateResult } from 'lit-html';

import type { SaveSlot, SlotNumber } from '@/core/saves/GameSaves';
import type { SaveSummary } from '@/core/saves/SavedGame';
import { View } from '@/lib/View';
import { isDefined } from '@/lib/value/isDefined';
import { getFamilyCrestUrl } from '@/ui/common/art/getFamilyCrestUrl';
import { hideBrokenImage } from '@/ui/common/art/hideBrokenImage';
import { localization } from '@/ui/common/i18n/i18n';

import { SaveSlotSelectedEvent } from './events/SaveSlotSelectedEvent';

import styles from './SaveSlots.module.scss';

export interface SaveSlotsContext {
  readonly canChoose: (slot: SaveSlot) => boolean;
  readonly namesHouse?: boolean;
}

export class SaveSlotsView extends View<SaveSlotsContext> {
  protected readonly rootClass = styles.slots!;

  public get template(): TemplateResult {
    return html`<div class=${styles.slots}></div>`;
  }

  public show(slots: readonly SaveSlot[], selected?: SlotNumber): void {
    const buttons = slots.map((slot) => this.renderSlot(slot, selected));

    render(buttons, this.element);
  }

  public focus(preferred?: SlotNumber): boolean {
    const button =
      this.element.querySelector<HTMLButtonElement>(
        `[data-slot="${preferred}"]:enabled`,
      ) ?? this.element.querySelector<HTMLButtonElement>('[data-slot]:enabled');

    button?.focus();

    return isDefined(button);
  }

  private renderSlot(slot: SaveSlot, selected?: SlotNumber): TemplateResult {
    const { number, status } = slot;
    const text = localization.text.title;
    const label =
      status === 'ready'
        ? this.renderCampaign(slot.summary)
        : text.slotStatus[status];
    const pressed = isDefined(selected) ? number === selected : nothing;
    const content = this.context.namesHouse
      ? this.renderHouse(slot)
      : html`<span>${text.slot(number)}</span> ${label}`;

    return html`<button class=${styles.slot} type="button" data-slot=${number}
      aria-pressed=${pressed} ?disabled=${!this.context.canChoose(slot)}
      @click=${() => this.publish(new SaveSlotSelectedEvent(slot))}>
      ${content}
    </button>`;
  }

  private renderHouse(slot: SaveSlot): TemplateResult {
    return slot.status === 'ready'
      ? this.renderHouseCampaign(slot.summary)
      : this.renderVacancy(slot.status);
  }

  private renderVacancy(
    status: Exclude<SaveSlot['status'], 'ready'>,
  ): TemplateResult {
    const text = localization.text.title;

    return html`<span class=${styles.vacant}>
      ${status === 'empty' ? text.emptySlot : text.slotStatus[status]}
    </span>`;
  }

  private renderHouseCampaign(summary: SaveSummary): TemplateResult {
    const { family, date } = summary;

    return html`
      <span class=${styles.campaign}>
        <img class=${styles.crest} src=${getFamilyCrestUrl({ name: family })} alt=""
          @error=${hideBrokenImage} />
        <span>${localization.name(family)}</span>
      </span>
      <span class=${styles.date}>${localization.date(date)}</span>
    `;
  }

  private renderCampaign({ family, date }: SaveSummary): TemplateResult {
    return html`<span class=${styles.campaign}>
      <img class=${styles.crest} src=${getFamilyCrestUrl({ name: family })} alt=${localization.name(family)}
        @error=${hideBrokenImage} />
      <span class=${styles.date}>${localization.date(date)}</span>
    </span>`;
  }
}
