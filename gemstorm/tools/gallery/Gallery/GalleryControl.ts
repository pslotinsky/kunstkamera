import { createCommandGroups } from '@/core/commands/province/catalog';
import type { World } from '@/core/domain/World';
import type { GameSaves } from '@/core/saves/GameSaves';
import { WorldFactory } from '@/core/WorldFactory';
import { Control } from '@/lib/Control';
import { EventBus } from '@/lib/EventBus';
import { localization } from '@/ui/common/i18n/i18n';
import type { SoundBoard } from '@/ui/common/sound/SoundBoard';
import { StrategyScreenControl } from '@/ui/screens/StrategyScreen/StrategyScreenControl';

import { Scene } from '../stories/Scene';
import type { Story } from '../stories/Story';
import { type GalleryContext, GalleryView } from './GalleryView';
import { LanguageChosenEvent } from './LanguageChosenEvent';
import { StoryChosenEvent } from './StoryChosenEvent';

export interface GalleryOptions extends GalleryContext {
  readonly sounds: SoundBoard;
  readonly saves: GameSaves;
}

export class GalleryControl extends Control<GalleryView> {
  private readonly sounds: SoundBoard;
  private readonly saves: GameSaves;
  private screen?: StrategyScreenControl | undefined;
  private story?: Story | undefined;

  public constructor({ sounds, saves, ...context }: GalleryOptions) {
    super(GalleryView, context);
    this.sounds = sounds;
    this.saves = saves;
  }

  protected override onMount(): void {
    this.subscribe(StoryChosenEvent, (event) => this.choose(event.id));
    this.subscribe(LanguageChosenEvent, (event) => {
      void localization.useLanguage(event.language);
    });
    localization.onChange((language) => {
      this.view.showLanguage(language);
      this.replay();
    }, this.signal);
    window.addEventListener(
      'hashchange',
      () => this.choose(location.hash.slice(1)),
      { signal: this.signal },
    );
    this.view.showLanguage(localization.current);
    this.choose(location.hash.slice(1));
  }

  protected override onUnmount(): void {
    this.screen?.unmount();
  }

  private choose(id: string): void {
    const { stories } = this.context;

    this.story = stories.find((story) => story.id === id) ?? stories[0];
    this.replay();
  }

  private replay(): void {
    const { story } = this;

    if (story) {
      history.replaceState(null, '', `#${story.id}`);
      this.view.showStory(story.id);
      this.play(story);
    }
  }

  private play(story: Story): void {
    const world = new WorldFactory().create();
    const events = new EventBus();
    const host = document.createElement('div');

    this.focusPlayerHome(world);
    this.screen?.unmount();
    host.style.display = 'contents';
    this.view.frame.replaceChildren(host);
    this.screen = new StrategyScreenControl({
      world,
      events,
      commands: createCommandGroups({ world, events }),
      sounds: this.sounds,
      saves: this.saves,
      saveBlocker: () => 'interruption',
    });
    this.screen.mount(host);
    story.play(new Scene(world, events));
  }

  private focusPlayerHome(world: World): void {
    const home = world.player.homeProvince;
    const queue = world.turnQueue;

    queue.reset();

    while (queue.current && !queue.current.isEqual(home)) {
      queue.next();
    }
  }
}
