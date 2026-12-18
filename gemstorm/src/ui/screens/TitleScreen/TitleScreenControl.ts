import type { SaveSlot, SlotNumber } from '@/core/saves/GameSaves';
import { Control } from '@/lib/Control';
import { isDefined } from '@/lib/value/isDefined';
import { localization } from '@/ui/common/i18n/i18n';
import { OptionsChosenEvent } from '@/ui/common/Options/events/OptionsChosenEvent';
import { OptionsClosedEvent } from '@/ui/common/Options/events/OptionsClosedEvent';
import { OptionsControl } from '@/ui/common/Options/OptionsControl';
import { SaveDetailsControl } from '@/ui/common/SaveDetails/SaveDetailsControl';
import { SaveSlotsControl } from '@/ui/common/SaveSlots/SaveSlotsControl';
import { IntroSetting } from '@/ui/common/settings/IntroSetting';

import { ContinueChosenEvent } from './events/ContinueChosenEvent';
import { LoadConfirmedEvent } from './events/LoadConfirmedEvent';
import { LoadGameChosenEvent } from './events/LoadGameChosenEvent';
import { LoadPickerClosedEvent } from './events/LoadPickerClosedEvent';
import { PrologueControl } from './Prologue/PrologueControl';
import { SceneControl } from './Scene/SceneControl';
import { TitleScreenView } from './TitleScreenView';
import type {
  MenuEntrance,
  TitleScreenContext,
  TitleScreenControls,
} from './types';

type LoadCampaign = (slot: SlotNumber) => boolean;

export class TitleScreenControl extends Control<
  TitleScreenView,
  TitleScreenControls
> {
  private slots: readonly SaveSlot[] = [];
  private selected?: SlotNumber | undefined;
  private loadCampaign: LoadCampaign = () => false;

  public constructor(context: TitleScreenContext) {
    super(TitleScreenView, context, {
      scene: new SceneControl(context),
      prologue: new PrologueControl(),
      options: new OptionsControl(context),
      saveSlots: new SaveSlotsControl({
        canChoose: ({ status }) => status === 'ready',
      }),
      saveDetails: new SaveDetailsControl(),
    });
  }

  public onLoad(handler: LoadCampaign): void {
    this.loadCampaign = handler;
  }

  public show(): void {
    this.reveal('plain');
  }

  public hide(): void {
    const { prologue, scene } = this.controls;

    scene.setPaused(true);
    scene.showPrologue();
    prologue.stop();
    this.view.hide();
  }

  protected override onMount(): void {
    this.subscribe(OptionsChosenEvent, () => this.openOptions());
    this.controls.options.view.subscribe(OptionsClosedEvent, () =>
      this.controls.scene.setPaused(false),
    );
    this.subscribe(ContinueChosenEvent, () => this.continueCampaign());
    this.subscribe(LoadGameChosenEvent, () => this.openLoadPicker());
    this.subscribe(LoadConfirmedEvent, () => this.loadSelected());
    this.subscribe(LoadPickerClosedEvent, () => this.resumeScene());
    this.controls.saveSlots.onSelect(({ number }) => this.select(number));
    window.addEventListener('storage', () => this.refreshWhileVisible(), {
      signal: this.signal,
    });
    this.open();
  }

  private open(): void {
    const opening = this.context.opening ?? 'intro';

    if (opening === 'intro') {
      this.openWithIntro();
    } else if (opening === 'options') {
      this.show();
      this.openOptions();
    } else {
      this.hide();
    }
  }

  private openWithIntro(): void {
    const { prologue, scene } = this.controls;

    if (new IntroSetting().isEnabled) {
      prologue.play({
        onAct: (act) => scene.showPrologue(act),
        onBegin: () => this.context.sounds.playMusic('intro', 'title'),
        onDone: (completed) =>
          this.reveal(completed ? 'afterIntro' : 'skippedIntro'),
      });
    } else {
      this.show();
    }
  }

  private reveal(entrance: MenuEntrance): void {
    const { prologue, scene } = this.controls;
    const isCut = entrance === 'skippedIntro';

    prologue.stop(isCut);
    scene.showPrologue(undefined, isCut);
    this.context.sounds.playMusic('title');
    this.view.showMenu(entrance);
    this.view.show();
    this.refreshSaves();
    this.view.focusMainMenu();
    scene.setPaused(false);
  }

  private openOptions(): void {
    this.controls.scene.setPaused(true);
    this.controls.options.show();
  }

  private resumeScene(): void {
    if (this.view.isVisible) {
      this.controls.scene.setPaused(false);
    }
  }

  private refreshWhileVisible(): void {
    if (this.view.isVisible) {
      this.refreshSaves();
    }
  }

  private refreshSaves(): void {
    const { saves } = this.context;

    this.slots = saves.list();
    this.view.showSaves(this.slots, saves.newest(this.slots)?.summary);
  }

  private continueCampaign(): void {
    const newest = this.context.saves.newest(this.slots);
    const isLoaded = isDefined(newest) && this.loadCampaign(newest.number);

    if (!isLoaded) {
      this.refreshSaves();
      this.view.showTitleMessage(localization.text.title.loadFailed);
    }
  }

  private openLoadPicker(): void {
    this.refreshSaves();
    this.selected = this.context.saves.newest(this.slots)?.number;
    this.controls.scene.setPaused(true);
    this.view.showLoadPicker(this.slots, this.selected);
  }

  private select(number: SlotNumber): void {
    this.selected = number;
    this.view.updateLoadPicker(this.slots, number);
  }

  private loadSelected(): void {
    const isLoaded =
      isDefined(this.selected) && this.loadCampaign(this.selected);

    if (isLoaded) {
      this.view.closeLoadPicker();
    } else {
      this.refreshSaves();
      this.view.updateLoadPicker(this.slots, this.selected);
      this.view.showLoadMessage(localization.text.title.loadFailed);
    }
  }
}
