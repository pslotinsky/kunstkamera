// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import type { FifthUnit } from '@/core/domain/FifthUnit';
import { HiredUnit } from '@/core/domain/HiredUnit';
import { Nerith } from '@/core/domain/Nerith';
import { FifthUnitPickerControl } from '@/ui/common/FifthUnitPicker/FifthUnitPickerControl';

function hired(name: string): FifthUnit {
  return HiredUnit.ofName(name)!;
}

function setup(units: readonly FifthUnit[], canLeaveEmpty = true) {
  const container = document.createElement('div');

  document.body.append(container);

  const picker = new FifthUnitPickerControl({ name: 'unit', canLeaveEmpty });

  picker.mount(container);
  picker.setUnits(units);

  const root = container.querySelector<HTMLElement>(
    '[data-unit-picker="unit"]',
  )!;
  const tile = (name: string) =>
    root.querySelector<HTMLButtonElement>(`[data-unit="${name}"]`)!;

  return {
    picker,
    tile,
    shown: () =>
      [...root.querySelectorAll<HTMLElement>('[data-unit]')].map(
        (button) => button.dataset.unit,
      ),
    pressed: () =>
      [...root.querySelectorAll<HTMLElement>('[aria-pressed="true"]')].map(
        (button) => button.dataset.unit,
      ),
  };
}

describe('FifthUnitPickerControl', () => {
  afterEach(() => document.body.replaceChildren());

  it('shows every offered unit as a tile, none chosen at first', () => {
    const picker = setup([hired('Grimhides'), hired('Lancers')]);

    expect(picker.shown()).toEqual(['Grimhides', 'Lancers']);
    expect(picker.pressed()).toEqual([]);
    expect(picker.picker.value).toBeUndefined();
  });

  it('brings a unit on the first click and leaves it home on the second', () => {
    const lancers = hired('Lancers');
    const picker = setup([hired('Grimhides'), lancers]);

    picker.tile('Lancers').click();

    expect(picker.picker.value).toBe(lancers);
    expect(picker.pressed()).toEqual(['Lancers']);

    picker.tile('Lancers').click();

    expect(picker.picker.value).toBeUndefined();
    expect(picker.pressed()).toEqual([]);
  });

  it('keeps a unit chosen when the picker may not be left empty', () => {
    const grimhides = hired('Grimhides');
    const picker = setup([grimhides], false);

    picker.picker.select(grimhides);
    picker.tile('Grimhides').click();

    expect(picker.picker.value).toBe(grimhides);
  });

  it('forgets a choice that is no longer offered', () => {
    const lancers = hired('Lancers');
    const picker = setup([hired('Grimhides'), lancers]);

    picker.tile('Lancers').click();
    picker.picker.setUnits([hired('Grimhides')]);

    expect(picker.picker.value).toBeUndefined();
  });

  it('says a one-battle unit is spent after the fight', () => {
    const picker = setup([new Nerith()]);

    expect(picker.tile('Nerith').textContent?.trim()).toContain('160 · once');
  });
});
