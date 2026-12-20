import { localization } from '@/ui/common/i18n/i18n';
import type { Prose } from '@/ui/common/i18n/prose';

export type PrologueAct = 'night' | 'oath' | 'storm' | 'dawn';

type StoryAct = Exclude<PrologueAct, 'night'>;

export interface StoryBeat {
  readonly act: PrologueAct;
  readonly prose: Prose;
}

class ToldBeat implements StoryBeat {
  public constructor(public readonly act: StoryAct) {}

  public get prose(): Prose {
    return localization.story(localization.text.title.story[this.act]);
  }
}

export const STORY: readonly StoryBeat[] = [
  new ToldBeat('oath'),
  new ToldBeat('storm'),
  new ToldBeat('dawn'),
];
