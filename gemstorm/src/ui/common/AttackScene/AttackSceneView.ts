import { html, type TemplateResult } from 'lit-html';

import type { Phase } from '@/core/domain/BattleClock';
import type { Landscape } from '@/core/domain/Province';
import { View } from '@/lib/View';
import { getPublicAssetUrl } from '@/ui/common/art/getPublicAssetUrl';

import { AttackScenePainter } from './AttackScenePainter';
import { FIELD } from './staging/Formation';
import type { Staging } from './staging/Staging';

import styles from './AttackScene.module.scss';

const SKIES: Readonly<Record<Phase, string>> = {
  sunrise: styles.sunrise!,
  noon: styles.noon!,
  sunset: styles.sunset!,
  midnight: styles.midnight!,
};

export class AttackSceneView extends View {
  protected readonly rootClass = styles.root!;

  private painter?: AttackScenePainter | undefined;

  public get template(): TemplateResult {
    return html`
      <div class=${styles.root}>
        <div class=${styles.sky} data-sky></div>
        <div class=${styles.backdrop} data-backdrop></div>
        <canvas
          class=${styles.canvas}
          width=${FIELD.width}
          height=${FIELD.height}
        ></canvas>
      </div>
    `;
  }

  public showGround(landscape: Landscape, phase: Phase): void {
    const source = getPublicAssetUrl(`landscape/${landscape}-${phase}.webp`);

    this.sky.className = `${styles.sky!} ${SKIES[phase]}`;
    this.backdrop.style.backgroundImage = `url(${source})`;
  }

  public paint(staging: Staging, timeMs: number): void {
    this.painter?.paint(staging, timeMs);
  }

  public clear(): void {
    this.painter?.clear();
  }

  protected override onMount(): void {
    const canvas = this.element.querySelector<HTMLCanvasElement>('canvas')!;
    const context = canvas.getContext?.('2d');

    this.painter = context ? new AttackScenePainter(context) : undefined;
  }

  private get sky(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-sky]')!;
  }

  private get backdrop(): HTMLElement {
    return this.element.querySelector<HTMLElement>('[data-backdrop]')!;
  }
}
