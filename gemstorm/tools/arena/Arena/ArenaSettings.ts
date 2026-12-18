import type { Phase } from '@/core/domain/BattleClock';
import type { Landscape } from '@/core/domain/Province';

export interface ArenaSettings {
  readonly target: string;
  readonly landscape: Landscape;
  readonly phase: Phase;
  readonly unitSize: number;
  readonly loneSize: number;
  readonly losses: number;
  readonly speed: number;
  readonly playsAllInTurn: boolean;
}
