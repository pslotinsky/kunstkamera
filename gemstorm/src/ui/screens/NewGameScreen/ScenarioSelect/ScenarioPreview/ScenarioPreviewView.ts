import { html, type TemplateResult } from 'lit-html';

import type { Scenario } from '@/config/scenarios';
import { View } from '@/lib/View';
import { localization } from '@/ui/common/i18n/i18n';
import { proseNodes } from '@/ui/common/i18n/proseNodes';

import styles from './ScenarioPreview.module.scss';

export class ScenarioPreviewView extends View {
  protected readonly rootClass = styles.root!;

  public get template(): TemplateResult {
    return html`
      <div class=${styles.root}>
        <p class=${styles.description} data-description></p>
      </div>
    `;
  }

  public showScenario(scenario: Scenario): void {
    this.element
      .querySelector('[data-description]')!
      .replaceChildren(
        ...proseNodes(localization.scenarioDescription(scenario.number)),
      );
  }
}
