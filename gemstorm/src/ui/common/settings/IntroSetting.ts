const INTRO_KEY = 'gemstorm.intro';
const OFF = 'off';
const ON = 'on';

export class IntroSetting {
  public get isEnabled(): boolean {
    try {
      return this.storage.getItem(INTRO_KEY) !== OFF;
    } catch (error) {
      console.debug('[settings] could not read the intro setting', error);

      return true;
    }
  }

  public setEnabled(enabled: boolean): void {
    try {
      this.storage.setItem(INTRO_KEY, enabled ? ON : OFF);
    } catch (error) {
      console.debug('[settings] could not store the intro setting', error);
    }
  }

  private get storage(): Storage {
    return globalThis.localStorage;
  }
}
