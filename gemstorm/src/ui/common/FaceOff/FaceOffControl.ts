import { Control } from '@/lib/Control';

import { type FaceOff, type FaceOffContext, FaceOffView } from './FaceOffView';

export class FaceOffControl extends Control<FaceOffView> {
  public constructor(context: FaceOffContext) {
    super(FaceOffView, context);
  }

  public show(faceOff: FaceOff): void {
    this.view.show(faceOff);
  }
}
