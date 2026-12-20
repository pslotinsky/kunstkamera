import { html, type TemplateResult } from 'lit-html';

import type { Family } from '@/core/domain/Family';
import { View } from '@/lib/View';
import { getGeneralPortraitUrl } from '@/ui/common/art/getGeneralPortraitUrl';
import { localization } from '@/ui/common/i18n/i18n';

import styles from './RulerPreview.module.scss';

export class RulerPreviewView extends View {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    const { stats } = localization.text.title;

    return html`
      <div class=${styles.root}>
        <img class=${styles.portrait} data-portrait alt="" />
        <div class=${styles.facts}>
          <span class=${styles.name} data-ruler-name></span>
          <span class=${styles.age} data-age></span>
          <dl class=${styles.stats}>
            <dt class=${styles.statName}>${stats.intelligence}</dt>
            <dd class=${styles.statValue} data-intelligence></dd>
            <dt class=${styles.statName}>${stats.war}</dt>
            <dd class=${styles.statValue} data-war></dd>
            <dt class=${styles.statName}>${stats.charisma}</dt>
            <dd class=${styles.statValue} data-charisma></dd>
          </dl>
          <span class=${styles.vassals} data-vassals></span>
        </div>
      </div>
    `;
  }

  public showRuler(family: Family, rulerAge: number): void {
    const { ruler } = family;
    const text = localization.text.title;

    this.query<HTMLImageElement>('[data-portrait]').src =
      getGeneralPortraitUrl(ruler);
    this.query('[data-ruler-name]').textContent = localization.name(ruler.name);
    this.query('[data-age]').textContent = text.age(rulerAge);
    this.query('[data-intelligence]').textContent = String(
      ruler.stats.intelligence,
    );
    this.query('[data-war]').textContent = String(ruler.stats.war);
    this.query('[data-charisma]').textContent = String(ruler.stats.charisma);
    this.query('[data-vassals]').textContent = text.vassals(
      family.vassals.length,
    );
  }

  private query<ElementType extends Element = HTMLElement>(
    selector: string,
  ): ElementType {
    return this.element.querySelector<ElementType>(selector)!;
  }
}
