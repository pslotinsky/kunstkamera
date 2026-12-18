import type { World } from '@/core/domain/World';
import type { GameSaves } from '@/core/saves/GameSaves';
import type { ChildrenViews } from '@/lib/Control';
import type { AttackSprites } from '@/ui/common/AttackScene/sprites/AttackSprites';
import type { SoundBoard } from '@/ui/common/sound/SoundBoard';
import type { NewGameScreenControl } from '@/ui/screens/NewGameScreen/NewGameScreenControl';
import type { TitleScreenControl } from '@/ui/screens/TitleScreen/TitleScreenControl';
import type { TitleOpening } from '@/ui/screens/TitleScreen/types';

export interface AppContext {
  readonly sounds: SoundBoard;
  readonly sprites: AttackSprites;
  readonly saves: GameSaves;
  readonly opening?: TitleOpening;
  readonly world?: World | undefined;
}

export type AppControls = {
  readonly titleScreen: TitleScreenControl;
  readonly newStrategyScreen: NewGameScreenControl;
};

export type AppViews = ChildrenViews<AppControls>;
