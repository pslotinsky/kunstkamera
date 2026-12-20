import type { Scenario } from '@/config/scenarios';
import type { Province } from '@/core/domain/Province';
import type { WorldMap } from '@/core/domain/WorldMap';
import { WorldFactory } from '@/core/WorldFactory';
import { Control } from '@/lib/Control';
import { localization } from '@/ui/common/i18n/i18n';
import { PlaqueControl } from '@/ui/common/Plaque/PlaqueControl';
import { MapPreviewControl } from '@/ui/screens/NewGameScreen/MapPreview/MapPreviewControl';

import { ScenarioMapView } from './ScenarioMapView';
import type { ScenarioMapControls } from './types';

export class ScenarioMapControl extends Control<
  ScenarioMapView,
  ScenarioMapControls
> {
  public constructor() {
    super(
      ScenarioMapView,
      {},
      {
        map: new MapPreviewControl(),
        date: new PlaqueControl({ name: 'date' }),
      },
    );
  }

  public show(scenario: Scenario, map: WorldMap, caption = ''): void {
    const startDate = new WorldFactory().getStartDate(scenario);

    this.controls.map.showMap(map);
    this.controls.date.showTitle(localization.date(startDate));
    this.view.showTitle(
      localization.scenario(scenario.number)?.name ?? '',
      localization.name(caption),
    );
  }

  public highlight(provinces: readonly Province[]): void {
    this.controls.map.highlight(provinces);
  }
}
