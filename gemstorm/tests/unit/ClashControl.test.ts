// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BattleSide } from '@/core/domain/BattleSide';
import { BattleUnit } from '@/core/domain/BattleUnit';
import { Cell } from '@/core/domain/Cell';
import { Clash } from '@/core/domain/Clash';
import { Facing } from '@/core/domain/Facing';
import { FifthUnit } from '@/core/domain/FifthUnit';
import { StandardUnit } from '@/core/domain/StandardUnit';
import type { Unit } from '@/core/domain/Unit';
import {
  AttackSheet,
  type AttackSheetParams,
} from '@/ui/common/AttackScene/sprites/AttackSheet';
import { SoundBoard } from '@/ui/common/sound/SoundBoard';
import { ClashControl } from '@/ui/screens/BattleScreen/Clash/ClashControl';
import { ClashMuster } from '@/ui/screens/BattleScreen/Clash/ClashMuster';

import { ReadySprites } from './factories';

const knights = StandardUnit.ofName('Knights')!;

function muster(unit: Unit, strength: number, side: BattleSide) {
  return new BattleUnit({
    unit,
    side,
    slot: 0,
    commanderWar: 50,
    strength,
    cell: new Cell(side.isAttacker ? 0 : 1, 0, 'plains'),
    facing: Facing.east,
  });
}

function clashOf(striker: BattleUnit, target: BattleUnit, losses = 0) {
  return new Clash({ striker, target, approach: 'front', losses, backlash: 0 });
}

function knightsClash() {
  return clashOf(
    muster(knights, 48, BattleSide.attacker),
    muster(knights, 48, BattleSide.defender),
  );
}

function spellSheet(): AttackSheet {
  const params: AttackSheetParams = {
    unit: 'knights',
    atlas: 'units/knights.webp',
    durationMs: 1275,
    events: [
      { name: 'cast', timeMs: 428 },
      { name: 'hit', timeMs: 737 },
    ],
    front: 40,
    layers: [{ anchor: 'striker' }, { anchor: 'target', atlas: 'x.webp' }],
    frames: [{ ms: 1275, cells: [null, null] }],
  };

  return new AttackSheet(params, new Image(), new Image());
}

function mountClash(sprites = new ReadySprites()) {
  const sounds = new SoundBoard();
  const control = new ClashControl({ sounds, sprites });

  control.mount(document.createElement('div'));

  return {
    control,
    strike: vi.spyOn(sounds, 'playStrike'),
    blow: vi.spyOn(sounds, 'playBlow'),
  };
}

describe('ClashMuster', () => {
  it('never draws more figures than the unit has troops', () => {
    const counted = new ClashMuster(
      clashOf(
        muster(knights, 5, BattleSide.attacker),
        muster(knights, 1, BattleSide.defender),
      ),
    );

    expect([counted.strikers, counted.targets]).toEqual([5, 1]);
  });

  it('draws a full block for a body of troops that can fill one', () => {
    const counted = new ClashMuster(knightsClash());

    expect([counted.strikers, counted.targets]).toEqual([12, 12]);
  });

  it('draws a Guardian alone however strong it is', () => {
    const voltryn = new FifthUnit({
      name: 'Voltryn',
      attack: 28,
      defense: 28,
      move: 3,
      range: 'circular',
      strength: 150,
    });
    const counted = new ClashMuster(
      clashOf(
        muster(knights, 48, BattleSide.attacker),
        muster(voltryn, 150, BattleSide.defender),
      ),
    );

    expect([counted.strikers, counted.targets]).toEqual([12, 1]);
  });

  it('fells the figures the losses take from the block', () => {
    const target = muster(knights, 48, BattleSide.defender);

    target.strength = 24;

    const clash = clashOf(muster(knights, 48, BattleSide.attacker), target, 24);
    const counted = new ClashMuster(clash);

    expect([counted.targets, counted.targetLosses]).toEqual([12, 6]);
  });
});

describe('ClashControl', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the plain beats when a unit has no attack sheet', () => {
    const { control, strike, blow } = mountClash();
    const done = vi.fn();

    control.play(knightsClash(), done);

    vi.advanceTimersByTime(1159);
    expect(strike).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(strike).toHaveBeenCalledExactlyOnceWith('melee');
    expect(blow).not.toHaveBeenCalled();

    vi.advanceTimersByTime(540);
    expect(blow).toHaveBeenCalledOnce();

    vi.advanceTimersByTime(1600);
    expect(done).toHaveBeenCalledOnce();
  });

  it('times the strike and the blow from the attack sheet', () => {
    const sprites = new ReadySprites();

    vi.spyOn(sprites, 'sheetOf').mockReturnValue(spellSheet());

    const { control, strike, blow } = mountClash(sprites);
    const done = vi.fn();

    control.play(knightsClash(), done);

    vi.advanceTimersByTime(800 + 428);
    expect(strike).toHaveBeenCalledExactlyOnceWith('magic');
    expect(blow).not.toHaveBeenCalled();

    vi.advanceTimersByTime(737 - 428);
    expect(blow).toHaveBeenCalledOnce();
    expect(done).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1600);
    expect(done).toHaveBeenCalledOnce();
  });

  it('never lands a clash that was stopped', () => {
    const { control, blow } = mountClash();
    const done = vi.fn();

    control.play(knightsClash(), done);
    vi.advanceTimersByTime(800);
    control.stop();
    vi.advanceTimersByTime(5000);

    expect(blow).not.toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
  });

  it('waits for the attack sheets before it starts', () => {
    const sprites = new ReadySprites();
    let release = () => {};

    vi.spyOn(sprites, 'whenReady').mockImplementation((_units, then) => {
      release = then;
    });

    const { control, strike } = mountClash(sprites);

    control.play(knightsClash(), () => {});
    vi.advanceTimersByTime(5000);
    expect(strike).not.toHaveBeenCalled();

    release();
    vi.advanceTimersByTime(1160);
    expect(strike).toHaveBeenCalledOnce();
  });
});
