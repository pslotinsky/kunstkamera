import { Control } from '@/lib/Control';
import { localization } from '@/ui/common/i18n/i18n';
import { IntroSetting } from '@/ui/common/settings/IntroSetting';
import { SoundSettings } from '@/ui/common/sound/SoundSettings';

import { ChannelStripControl } from './ChannelStrip/ChannelStripControl';
import { VolumeDragEndedEvent } from './ChannelStrip/events/VolumeDragEndedEvent';
import { IntroToggledEvent } from './events/IntroToggledEvent';
import { LanguageChosenEvent } from './events/LanguageChosenEvent';
import { MuteChangedEvent } from './events/MuteChangedEvent';
import { OptionsView } from './OptionsView';
import type { OptionsContext, OptionsControls } from './types';

export class OptionsControl extends Control<OptionsView, OptionsControls> {
  private readonly intro = new IntroSetting();

  public constructor(context: OptionsContext) {
    const { sounds } = context;
    const text = localization.text.options;

    super(OptionsView, context, {
      music: new ChannelStripControl({
        channel: sounds.music,
        name: 'music',
        label: text.music,
      }),
      sfx: new ChannelStripControl({
        channel: sounds.sfx,
        name: 'sfx',
        label: text.soundEffects,
      }),
    });
  }

  public show(): void {
    const { languageBlocked } = this.context;

    this.view.show(this.intro.isEnabled, languageBlocked?.() ?? false);
  }

  protected override onMount(): void {
    const { sounds } = this.context;
    const { music, sfx } = this.controls;
    const settings = new SoundSettings(sounds);

    this.subscribe(MuteChangedEvent, (event) => {
      sounds.master.setEnabled(!event.muted);
      music.showState();
      sfx.showState();
      settings.store();
    });
    this.subscribe(IntroToggledEvent, (event) =>
      this.intro.setEnabled(event.enabled),
    );
    this.subscribe(LanguageChosenEvent, (event) => {
      if (!this.context.languageBlocked?.()) {
        localization.setLanguage(event.language);
      }
    });
    music.view.subscribe(MuteChangedEvent, () => settings.store());
    music.view.subscribe(VolumeDragEndedEvent, () => settings.store());
    sfx.view.subscribe(MuteChangedEvent, () => settings.store());
    sfx.view.subscribe(VolumeDragEndedEvent, () => {
      sounds.playClick();
      settings.store();
    });
  }
}
