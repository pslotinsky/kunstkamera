// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProvinceUpdatedEvent } from '@/core/events/ProvinceUpdatedEvent';
import { TurnEndedEvent } from '@/core/events/TurnEndedEvent';
import { TurnHeldEvent } from '@/core/events/TurnHeldEvent';
import { TurnReleasedEvent } from '@/core/events/TurnReleasedEvent';
import { TurnStartedEvent } from '@/core/events/TurnStartedEvent';
import { WorldFactory } from '@/core/WorldFactory';
import { EventBus } from '@/lib/EventBus';
import { SoundBoard } from '@/ui/common/sound/SoundBoard';
import { GameMenuControl } from '@/ui/screens/StrategyScreen/GameMenu/GameMenuControl';
import type { GameMenuContext } from '@/ui/screens/StrategyScreen/GameMenu/types';

import { makeSaves } from './factories';

let menu: GameMenuControl | undefined;

function setup(overrides: Partial<GameMenuContext> = {}) {
  const events = overrides.events ?? new EventBus();
  const held = vi.fn();
  const released = vi.fn();
  const quit = vi.fn();
  const container = document.body.appendChild(document.createElement('div'));

  events.subscribe(TurnHeldEvent, held);
  events.subscribe(TurnReleasedEvent, released);
  menu = new GameMenuControl({
    events,
    sounds: new SoundBoard(),
    world: new WorldFactory().create(),
    saves: overrides.saves ?? makeSaves().saves,
    isSaveBlocked: () => false,
    ...overrides,
  });
  menu.mount(container);
  menu.onQuit(quit);
  menu.open();

  return { menu, held, released, quit };
}

function button(label: string): HTMLButtonElement {
  return [...document.querySelectorAll('button')].find(
    (candidate) => candidate.textContent?.trim() === label,
  )!;
}

function dialog(heading: string): HTMLDialogElement {
  return document.querySelector<HTMLDialogElement>(
    `dialog[aria-labelledby="${heading}"]`,
  )!;
}

function isShown(section: 'choices' | 'confirm'): boolean {
  const element = document.querySelector<HTMLElement>(`[data-${section}]`)!;

  return ![...element.classList].some((name) => name.includes('hidden'));
}

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  menu?.unmount();
  menu = undefined;
  document.body.replaceChildren();
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

describe('GameMenuControl', () => {
  it('holds the turn while open and resumes play on Resume', () => {
    const { held, released } = setup();

    expect(dialog('game-menu-heading').open).toBe(true);
    expect(held).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(button('Resume'));

    button('Resume').click();

    expect(dialog('game-menu-heading').open).toBe(false);
    expect(released).toHaveBeenCalledOnce();
  });

  it('holds the turn only once when opened twice', () => {
    const { menu, held } = setup();

    menu.open();

    expect(held).toHaveBeenCalledOnce();
  });

  it('opens Options over the menu', () => {
    setup();

    button('Options').click();

    expect(dialog('options-heading').open).toBe(true);
    expect(dialog('game-menu-heading').open).toBe(true);
  });

  it('warns only about progress made since the menu came up', () => {
    const world = new WorldFactory().create();
    const events = new EventBus();
    const [mine, rival] = [
      world.map.provinces.find((province) => world.isPlayerRun(province))!,
      world.map.provinces.find((province) => world.isComputerRun(province))!,
    ];
    setup({ world, events });
    const warning = () => {
      button('Back').click();
      button('Quit to Title').click();

      return document.querySelector('[data-quit-warning]')?.textContent;
    };

    button('Quit to Title').click();
    events.publish(new TurnStartedEvent(1, mine));
    expect(warning()).toBe('Nothing will be lost');

    events.publish(new ProvinceUpdatedEvent(mine));
    expect(warning()).toBe(
      "This turn's changes are not saved and will be lost",
    );

    events.publish(new TurnEndedEvent(1));
    events.publish(new TurnEndedEvent(1));
    events.publish(new TurnStartedEvent(2, rival));
    events.publish(new TurnEndedEvent(2));
    events.publish(new TurnStartedEvent(3, mine));
    events.publish(new TurnEndedEvent(3));

    expect(warning()).toBe('Your last 2 turns are not saved and will be lost');
  });

  it('asks before quitting, and Back returns to the choices', () => {
    const { quit } = setup();
    const stay = document.querySelector<HTMLButtonElement>('[data-stay]')!;

    button('Quit to Title').click();

    expect(isShown('confirm')).toBe(true);
    expect(isShown('choices')).toBe(false);
    expect(document.activeElement).toBe(stay);
    expect(stay.textContent?.trim()).toBe('Back');

    stay.click();

    expect(isShown('choices')).toBe(true);
    expect(isShown('confirm')).toBe(false);
    expect(quit).not.toHaveBeenCalled();
  });

  it('quits once the player confirms', () => {
    const { quit } = setup();

    button('Quit to Title').click();
    button('Quit').click();

    expect(quit).toHaveBeenCalledOnce();
  });

  it('checks eligibility again on replacement and keeps the menu open after a rejected write', () => {
    const { saves, storage, values } = makeSaves();
    const setItem = vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });
    values.set('gemstorm.save.1', '{broken save');
    const world = new WorldFactory().create();
    while (
      world.turnQueue.current &&
      !world.isPlayerRun(world.turnQueue.current)
    ) {
      world.turnQueue.next();
    }
    const isSaveBlocked = vi.fn<() => boolean>(() => false);
    const { released } = setup({ world, saves, isSaveBlocked });

    button('Save Game').click();
    const damaged =
      document.querySelector<HTMLButtonElement>('[data-slot="1"]')!;
    expect(damaged.textContent?.trim()).toBe('Unreadable save');
    damaged.click();
    const replace = button('Replace');
    replace.focus();
    isSaveBlocked.mockReturnValue(true);
    replace.click();
    expect(setItem).not.toHaveBeenCalled();
    const message =
      dialog('game-menu-heading').querySelector('[role="status"]');
    expect(message?.textContent).toBe('');

    isSaveBlocked.mockReturnValue(false);
    replace.click();
    expect(setItem).toHaveBeenCalledOnce();
    expect(message?.textContent).toBe('The game could not be saved');
    expect(document.activeElement).toBe(replace);
    expect(dialog('game-menu-heading').open).toBe(true);
    expect(values.get('gemstorm.save.1')).toBe('{broken save');
    expect(released).not.toHaveBeenCalled();
  });
});
