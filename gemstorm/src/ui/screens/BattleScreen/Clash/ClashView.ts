import { html, type TemplateResult } from 'lit-html';

import type { BattleUnit } from '@/core/domain/BattleUnit';
import type { Clash } from '@/core/domain/Clash';
import { countTo } from '@/lib/dom/countTo';
import { View } from '@/lib/View';
import type { AttackSceneView } from '@/ui/common/AttackScene/AttackSceneView';
import type { AttackSprites } from '@/ui/common/AttackScene/sprites/AttackSprites';
import { unitPreview } from '@/ui/common/art/unitPreview';
import { localization } from '@/ui/common/i18n/i18n';
import type { SoundBoard } from '@/ui/common/sound/SoundBoard';

import { ClashSkippedEvent } from './ClashSkippedEvent';

import styles from './Clash.module.scss';

type Corner = 'striker' | 'target';

export interface ClashContext {
  readonly sounds: SoundBoard;
  readonly sprites: AttackSprites;
}

export class ClashView extends View<ClashContext, { scene: AttackSceneView }> {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    return html`
      <div
        class="${styles.root} ${styles.hidden}"
        data-clash
        @click=${() => this.publish(new ClashSkippedEvent())}
      >
        ${this.views.scene.template}
        <div class=${styles.banner}>
          <img class=${styles.face} data-face="striker" alt="" />
          <span class=${styles.name} data-name="striker"></span>
          <span class=${styles.tally} data-tally="striker"></span>
          <span class=${styles.versus}>${localization.text.battle.versus}</span>
          <span class=${styles.tally} data-tally="target"></span>
          <span class=${styles.name} data-name="target"></span>
          <img class=${styles.face} data-face="target" alt="" />
        </div>
      </div>
    `;
  }

  public show(clash: Clash): void {
    this.showCorner(
      'striker',
      clash.striker,
      clash.strikerLeft + clash.strikerLosses,
    );
    this.showCorner('target', clash.target, clash.targetLeft + clash.losses);
    this.element.classList.remove(styles.hidden!);
  }

  public land(clash: Clash): void {
    this.settle('striker', clash.strikerLeft, clash.strikerLosses);
    this.settle('target', clash.targetLeft, clash.losses);
  }

  public hide(): void {
    this.element.classList.add(styles.hidden!);
  }

  private showCorner(corner: Corner, unit: BattleUnit, strength: number): void {
    const name = localization.name(unit.name);

    this.faceOf(corner).src = unitPreview(unit.unit);
    this.faceOf(corner).alt = name;
    this.nameOf(corner).textContent = name;
    this.tallyOf(corner).textContent = String(strength);
  }

  private settle(corner: Corner, left: number, losses: number): void {
    if (losses > 0) {
      countTo(this.tallyOf(corner), left + losses, left);
    }
  }

  private faceOf(corner: Corner): HTMLImageElement {
    return this.element.querySelector<HTMLImageElement>(
      `[data-face="${corner}"]`,
    )!;
  }

  private nameOf(corner: Corner): HTMLElement {
    return this.element.querySelector<HTMLElement>(`[data-name="${corner}"]`)!;
  }

  private tallyOf(corner: Corner): HTMLElement {
    return this.element.querySelector<HTMLElement>(`[data-tally="${corner}"]`)!;
  }
}
