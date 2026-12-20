import type { Phase } from '@/core/domain/BattleClock';
import type { Landscape } from '@/core/domain/Province';
import { Control } from '@/lib/Control';

import { AttackSceneView } from './AttackSceneView';
import type { Staging } from './staging/Staging';

export class AttackSceneControl extends Control<AttackSceneView> {
  public constructor() {
    super(AttackSceneView, {});
  }

  public showGround(landscape: Landscape, phase: Phase): void {
    this.view.showGround(landscape, phase);
  }

  public paint(staging: Staging, timeMs: number): void {
    this.view.paint(staging, timeMs);
  }

  public clear(): void {
    this.view.clear();
  }
}
