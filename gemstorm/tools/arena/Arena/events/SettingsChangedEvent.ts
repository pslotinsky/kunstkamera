import type { ArenaSettings } from '../ArenaSettings';

export class SettingsChangedEvent {
  public constructor(public readonly settings: ArenaSettings) {}
}
